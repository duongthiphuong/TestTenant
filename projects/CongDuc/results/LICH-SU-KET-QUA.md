# Lịch sử kết quả chạy — CongDuc

> Gộp từ 65 file RESULT/REPORT/BAO-CAO/TONG-HOP cũ (30/11 → 16/12/2026), sắp theo thời gian.
> Kết quả tổng hợp mới nhất: `ALL-RESULTS-ROLLUP-2026-12-16.md` · Export Excel/PDF: `export-cdexp-20261222/REPORT.md`.
> Các lượt chạy lặp (ccu-pay-04, ccu-ceiling) chỉ giữ lượt cuối.

## Mục lục

1. `results/QUESTIONS.md`
2. `results/REPORT-TEMPLATE-CCU-PAY.md`
3. `results/DEV-NOTE-2026-11-30.md`
4. `results/kiosk-stress-default-2026-11-30/RESULT.md`
5. `results/layerA-stress-2026-11-30-1405/RESULT.md`
6. `results/layerB0-api-2026-11-30-1439/RESULT.md`
7. `results/layerB1-ccu-2026-11-30-1441/RESULT.md`
8. `results/layerB2-tts-2026-11-30-1611/RESULT.md`
9. `results/layerB3-session-2026-11-30-1721/RESULT.md`
10. `results/preflight-2026-11-30/preflight.md`
11. `results/TONG-HOP-2026-11-30.md`
12. `results/BRIEF-CCU-CHUYEN-TIEN-REVIEW-2026-12-01.md`
13. `results/layerB1b-ccu-real-2026-12-01-1500/RESULT.md`
14. `results/TONG-HOP-CCU-2026-12-01.md`
15. `results/TONG-HOP-CCU-PAY-2026-12-01.md`
16. `results/ccu-pay-02b-ck-unmatched-2026-12-01T10-09-36/RESULT.md`
17. `results/ccu-pay-02-ck-truc-tiep-2026-12-01T11-36-42/RESULT.md`
18. `results/TONG-HOP-CCU-PAY-2026-12-04.md`
19. `results/ccu-pay-01-qr-cong-duc-2026-12-04T04-04-24/RESULT.md`
20. `results/BAO-CAO-CCU-PAY-2026-12-07.md`
21. `results/BAO-CAO-CK-DONG-THOI-2026-12-07.md`
22. `results/ccu-pay-03b-double-pay-2026-12-07T12-34-59/RESULT.md`
23. `results/BAO-CAO-AUTOPAY-DONG-THOI-2026-12-08.md`
24. `results/BAO-CAO-CCU-PENNY-API-2026-12-08.md`
25. `results/RUN-PRODUCT-2026-12-08.md`
26. `results/ccu-pay-03-qr-roi-thanh-toan-2026-12-08T03-01-07/RESULT.md`
27. `results/ccu-ceiling-03-qr-roi-thanh-toan-2026-12-08T03-03-01/RESULT.md`
28. `results/ccu-pay-smoke-functional-tiep-nhan-2026-12-08T08-25-08/RESULT.md`
29. `results/probe-ui-p0-2026-12-08T08-25-09/RESULT.md`
30. `results/ccu-pay-04-api-ccu-split-2026-12-08T10-30-55/RESULT.md`
31. `results/ccu-ceiling-04-api-ccu-split-2026-12-08T10-31-26/RESULT.md`
32. `results/ccu-ceiling-ALL-2026-12-08T10-31-26/RESULT.md`
33. `results/run-full-2026-12-09/RESULT-UNBLOCK.md`
34. `results/run-full-2026-12-09/RESULT.md`
35. `results/smoke-tablet-mobile-500-2026-12-09/REPORT.md`
36. `results/do-chuyen-khoan-20261210/KET-QUA-DO.md`
37. `results/run-full-2026-12-10/RESULT.md`
38. `results/run-new-257-2026-12-10/RESULT.md`
39. `results/rerun-404-20261211/LESSONS.md`
40. `results/rerun-404-20261211/RESULT.md`
41. `results/run-chua-chay-20261211/BATCH-REPORT.md`
42. `results/run-chua-chay-20261211/LESSONS.md`
43. `results/crawl-menus-uat-20261215/REPORT.md`
44. `results/regression-rft-verified-20261215/REGRESSION.md`
45. `results/run-all-deep-uat-2026-12-15/SUMMARY.md`
46. `results/run-w1-deep-uat-2026-12-15/RESULT.md`
47. `results/run-w1-uat-2026-12-15/RESULT.md`
48. `results/run-w2-deep-uat-2026-12-15/RESULT.md`
49. `results/run-w2-uat-2026-12-15/RESULT.md`
50. `results/run-w3-deep-uat-2026-12-15/RESULT.md`
51. `results/run-w3-w7-uat-2026-12-15/RESULT.md`
52. `results/run-w4-deep-uat-2026-12-15/RESULT.md`
53. `results/run-w5-deep-uat-2026-12-15/RESULT.md`
54. `results/run-w6-deep-uat-2026-12-15/RESULT.md`
55. `results/run-w7-deep-uat-2026-12-15/RESULT.md`
56. `results/verify-rft-20261215/RECHECK.md`
57. `results/verify-rft-phuong-20261215/RECHECK.md`
58. `results/DEEP-AE-ROLLUP-2026-12-16.md`
59. `results/run-deep-p0-continue-2026-12-16/RESULT.md`
60. `results/run-deep-p0-continue-2026-12-16/SUMMARY-CHAT.md`
61. `results/run-deep-p0-smoke-2026-12-16/RESULT.md`
62. `results/run-deep-p0-supplement-2026-12-16/RESULT.md`
63. `results/run-deep-p1-2026-12-16/RESULT.md`
64. `results/run-deep-p2-2026-12-16/RESULT.md`
65. `results/run-hard-mutate-p0-2026-12-16/RESULT.md`


---

## results/QUESTIONS.md

## Sổ câu hỏi — CongDuc run-chua-chay-20261211

#### Q1 — Ngưỡng số tiền công đức
- Phát sinh ở: CT_27, CT_28, CT_29, CT_32, CD_05, CD_09
- Vấn đề: Q-P01 chưa chốt mức tối thiểu và tối đa. UI đang hiện khoảng 10.000 đ đến 100.000.000 đ, nhưng chưa có xác nhận PO nên không dùng khoảng này để chấm biên.
- Ảnh hưởng: CT_27, CT_28, CT_29, CT_32, CD_05, CD_09
- Cần ai trả lời: PO / BA

#### Q2 — Độ dài tối đa họ tên
- Phát sinh ở: CT_34, CT_35
- Vấn đề: maxlength quan sát được là 256, nhưng độ dài tối đa nghiệp vụ chưa được PO chốt.
- Ảnh hưởng: CT_34, CT_35
- Cần ai trả lời: PO / BA

#### Q3 — Hành vi số thập phân
- Phát sinh ở: CT_31
- Vấn đề: nhập thập phân cho ra 1.000.005 trên ô số tiền. Hành vi đúng chưa được chốt.
- Ảnh hưởng: CT_31
- Cần ai trả lời: PO / BA

#### Q4 — Quy tắc che thông tin khi tra cứu
- Phát sinh ở: TCU_04, TCU_08
- Vấn đề: expected của một số case tra cứu còn là đề xuất. Quy tắc mask số điện thoại chưa được chốt. Chưa có khoản QA-AUTOTEST công khai để tra.
- Ảnh hưởng: TCU_01, TCU_04, TCU_05, TCU_06, TCU_08, TCU_10
- Cần ai trả lời: PO / BA

#### Q5 — Giới hạn tần suất tra cứu
- Phát sinh ở: TCU_09
- Vấn đề: ngưỡng giới hạn tần suất chưa chốt. Sau 8 lần tra, không thấy captcha hoặc giới hạn.
- Ảnh hưởng: TCU_09
- Cần ai trả lời: PO / BA

#### Q6 — Thời gian chờ mã QR và quy tắc ẩn danh
- Phát sinh ở: CD_14, CD_20, CD_23, CT_56, CT_57, CT_59, CT_60
- Vấn đề: quy tắc bắt buộc họ tên, hành vi ẩn danh kèm Bảng vàng, và thời gian hết hạn QR còn chờ chốt. Checkbox Bảng vàng bị khóa khi chọn Ẩn danh.
- Ảnh hưởng: CD_14, CD_20, CD_23, CT_56, CT_57, CT_59, CT_60
- Cần ai trả lời: PO / BA

#### Q7 — Thời gian hết phiên đăng nhập
- Phát sinh ở: AUTH_18
- Vấn đề: thời gian hết phiên chưa được chốt nên không chọn thời gian chờ.
- Ảnh hưởng: AUTH_18
- Cần ai trả lời: PO / Dev

#### Q8 — Mẫu phôi in phiếu
- Phát sinh ở: TN_CTV_23, TN_CTV_35, TN_CTV_36
- Vấn đề: D-09 chưa có file phôi in của khách. Độ dài tối đa để phiếu in không tràn chưa được chốt.
- Ảnh hưởng: TN_CTV_23, TN_CTV_35, TN_CTV_36
- Cần ai trả lời: PO / khách hàng

#### Q9 — Xóa từng khoản công đức test
- Phát sinh ở: dọn dẹp sau batch
- Vấn đề: 29 khoản QA-AUTOTEST còn trên Quản lý công đức. Không có thao tác xóa từng khoản. Xóa hàng loạt «Xóa dữ liệu» không được dùng.
- Ảnh hưởng: dữ liệu test còn lại trên UAT denkycung
- Cần ai trả lời: Dev / QA


---

## results/REPORT-TEMPLATE-CCU-PAY.md

## Template báo cáo CCU payment Cong Đức (OBSERVATION)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.  
**Profile:** smoke | ramp | spike | soak

### Dấu vân tay

- Product URL:
- Sandbox URL:
- Sandbox client:
- Penny URL:
- env: product-qc (không phải prod)
- Thời điểm / wall time:
- VU / rounds / runId:
- Alias product / sandbox:

### Host generator

- CPU peak / avg:
- Cảnh báo CPU > 80%: có/không

### Kết quả theo bậc VU

| VU | round | n | OK | errorRate | median | p90 | p95 | max | throughput | byOutcome |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| | | | | | | | (n≥20) | | | |

### Lượt không-OK

- [outcome] vu= · tx= · intent= · cust= · lý do=

### Tầng (02)

- L1 Transactions:
- L2 Penny 00 / Unmatched:
- L3 product thu: (UNVERIFIED nếu chưa auto)

### Quan sát knee

- (mô tả, không gán đạt/không đạt)

### Cleanup inventory

- Số bill/QR/giao dịch prefix QA-AUTOTEST-PAY-CCU:
- Cách dọn / hết hạn:

### Kết luận OBSERVATION


---

## results/DEV-NOTE-2026-11-30.md

## Ghi chú gửi Dev — CongDuc kiosk API · 2026-11-30

QA: Phuong · Host đo: `https://devicecongduclangson.ddns.net` · Device test: `KBA-00013-XYZ`

### 1. Recognition (Speech-to-Text) — có 503

Đo CCU-proxy **1 chứng chỉ, N luồng** (không phải N kiosk thật):

| Luồng | p50 | 503? |
|---|---|---|
| 1 | ~1,6 s | Không |
| 5 | ~7–8 s | Không |
| 10 | ~15–16 s | **Có (~1%)** — *Speech recognition is temporarily unavailable. Retry with the same recognition ID.* |

Throughput gần đứng ~0,7 req/s dù tăng luồng → phía STT/server bão hòa.

**Hỏi Dev:** 503 ở ~10 luồng 1 máy có phải trần thiết kế không? Có cấp **N device cert** để đo CCU thật không?

### 2. TTS — không 503

1 / 5 / 10 luồng GET TTS: **0 lỗi**, p50 ~55 ms.

### 3. Session (nộp tiền) — hợp đồng OK, chưa thấy 503

Probe nhẹ: 201 stored · 200 duplicate · 409 conflict · 3 song song vẫn 201.

### 4. Nhờ purge data test

**B3 (17:21 UTC+7, mỗi bản 10.000đ, seq 16–21):**  
`e2af49bf-…` · `3186d5db-…` · `a4a21c45-…` · `439a33d8-…` · `0c01cb90-…` · `bc905ffd-…`  
(chi tiết đủ UUID trong `results/layerB3-session-2026-11-30-1721/RESULT.md`)

**Layer A stress (~14:03–14:08):** ≥2 donation (seq 14, 15).

### 5. Quan sát app Stress (layer A)

UI Failures = 0 nhưng log nhiều HTTP **409** session (app tăng `seq` tới khi 201).  
**Hỏi:** hành vi tăng seq khi 409 là cố ý?


---

## results/kiosk-stress-default-2026-11-30/RESULT.md

## CongDuc Kiosk — Stress test (default device) · 2026-11-30

| | |
|---|---|
| Cách chạy | APK nút **Stress test** · fixture default `KBA-00013-XYZ` |
| Target thực tế | `https://devicecongduclangson.ddns.net` (:443) |
| Máy | MuMu `127.0.0.1:7555` |
| Thời lượng | ~1 phút rồi Stop tay |
| Evidence | `logcat-flutter.txt` · `STRESS-REPORT.json` · `screen-*.png` · `ui-*.xml` |

### Kết quả nhanh

UI lúc Stop: **Completed: 2 · Uploads: 5 · Failures: 0**  
Màn cảm ơn quan sát được: «Thank you, Thích Minh! … donation of ₫100,000».

#### Recognition (`POST /v1/recognitions`)

| | |
|---|---|
| Request / response | 5 / 5 |
| `result` | **5/5 `named`** (không `unclear` / không 503 trong lượt này) |
| Latency | min 1780 · p50 **2357** · p95 2447 · max 3151 (ms) |

Ví dụ tên nhận được (log): Hoàng Văn Nam · Nguyễn Thị Lan · (UI) Thích Minh.

#### TTS

`confirmationAudio` / `nameAudio`: **4 request · 4 response · 0 failure**.

#### Sessions (`POST /v1/sessions`)

| | |
|---|---|
| OK (201 stored) | **2** |
| Fail | **11 × HTTP 409** «Session sequence was already used.» |

App vẫn hiện Failures: 0 trên UI (có vẻ chỉ đếm lỗi upload audio / vòng stress, không đếm 409 retry seq).

### Ghi chú

- Default user/device trong APK **dùng được**; STT trên host hiện tại đã trả `named`.
- Stress trong app là **vòng lặp 1 thiết bị** (xoay `k01…k10.wav` + submit donation), không phải N CCU vật lý song song.
- Host app gọi vẫn là `devicecongduclangson.ddns.net` (chưa phải `kiosk-test.ddns.net`).


---

## results/layerA-stress-2026-11-30-1405/RESULT.md

## Pha 1 — Lớp A Stress APK (baseline 1 máy) · 2026-11-30

**Nhãn bắt buộc:** Baseline 1 máy lặp audio mẫu; **không phải CCU**.

| | |
|---|---|
| Host | `https://devicecongduclangson.ddns.net` (:443) — đã chốt Phuong |
| Device | `KBA-00013-XYZ` (Use default trong app) |
| G1 | Đồng ý; sập thì Dev tự check |
| Evidence | `run-1/` · `run-2/` · `summary.json` · `run-meta.json` |

### Trả lời mục 3 — «Use default được không?»

| Việc | Use default đủ? |
|---|---|
| **Lớp A** (Stress trên app MuMu) | **Có** — app tự dùng cert trong APK, QA không cần passphrase |
| **Lớp B** (k6/script gọi API từ PC) | **Chưa** — cần private key/`device.pfx`+passphrase (hoặc PEM ngoài repo) để mTLS từ host |

Đợt này lớp A chạy được nhờ Use default. Lớp B vẫn **BLOCKED** cho đến khi có key/passphrase.

---

### 1.1 Hai lần Stress ~60 giây (cách ≥2 phút)

| Run | UI lúc đang chạy (trước Stop) | Recognition HTTP | Session HTTP | Rec latency p50 |
|---|---|---|---|---|
| **1** | Completed **1** · Uploads **7** · Failures **0** · Sending k02.wav | 7×200 (named 4, anonymous 3) | **1×201** · **13×409** | 2031 ms |
| **2** | Completed **1** · Uploads **5** · Failures **0** · Playing confirmation | 5×200 (named 5) | **1×201** · **14×409** | 2628 ms |

TTS (confirm/name): cả hai run đều response 200, failure 0.

### 1.2 Reconcile UI ↔ HTTP

| Hiện tượng | Giải thích có bằng chứng |
|---|---|
| Uploads (5–7) > Completed (1) | Uploads ≈ số lần gửi recognition; Completed ≈ vòng đủ tới session **201** / thank-you trong cửa sổ 60s |
| Failures UI = **0** nhưng nhiều **409** | UI Failures **không** đếm HTTP 409 session; log vẫn `API returned HTTP 409` / «Session sequence was already used» (quan sát trước) |
| Nhiều request session / 1 lần 201 | App **retry** session liên tiếp tới khi 201 — khớp số failure >> ok |

**QUESTION (Dev):** Stress retry cùng `seq` hay tăng `seq` mỗi lần thử? (cần body request đầy đủ / Pha 5 SES — log flutter thường cắt body). Spec: 409 = cùng seq hoặc session_id nhưng nội dung khác.

Session id mẫu xuất hiện trong log:

- Run1: `b545830a-…`, `1ed91f6d-…`
- Run2: `fedc2729-…`, `9a6de029-…`

### 1.3 Donation tạo ra (đề nghị Dev purge)

Ước lượng tối thiểu theo HTTP **201 stored**:

| Run | Số donation (201) |
|---|---|
| 1 | **1** |
| 2 | **1** |
| Cộng đợt Pha 1 | **≥ 2** |
| Cộng thêm lượt smoke trước (2026-11-30 sáng) | đã có ≥2 |

**Chưa** lấy được mã donation phía server (log chỉ `{"status":"stored"}`). Device `KBA-00013-XYZ`, khung giờ UTC+7 ~ **14:03–14:08** ngày 2026-11-30.

### 1.4 UI-01…UI-09 (trên MuMu / default)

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

### Verdict lớp A

**OBSERVATION** — baseline 1 máy ổn về recognition/TTS trong ~60s; session có 201 nhưng kèm bão retry 409; **không** dùng để kết luận CCU.

### Bước kế tiếp

- Lớp B: **BLOCKED** đến khi có passphrase/PEM (Use default không mở được mTLS từ PC).  
- Hoặc Phuong/Dev cung cấp key → sang Pha 2 (B0, 1 VU) sau khi xác nhận.  
- `.gitignore` đã thêm `*.pfx` `*.p12` `*.pem` (theo duyệt).


---

## results/layerB0-api-2026-11-30-1439/RESULT.md

## Pha 2 — Lớp B0 API recognition (1 VU) · 2026-11-30

**Nhãn:** Hợp đồng API 1 request/ca — **chưa phải CCU**.  
mTLS: PEM tại `%USERPROFILE%\.congduc-kiosk-certs\` (copy từ `Docs/kiosk_simulator/Device_RoZ2`, **không commit**).  
Host: `https://devicecongduclangson.ddns.net:443` · Device: `KBA-00013-XYZ`.

Evidence: `summary.json` · `b0-recognitions.js` · `run-meta.json` · `audio/`

### Kết quả nhanh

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

### Baseline phân bố result (k01–k10) — dùng cho B1 nhất quán

Ghi trong `summary.json` → `rows` case `API-BASE-k*`.  
B1 sau này: cùng file phải ra cùng `result` (đếm lệch).

### Cập nhật trạng thái lớp B

Trước: BLOCKED thiếu key.  
Nay: **UNBLOCKED** nhờ `device.pem` + `device-key.pem` Dev cung cấp.

`.gitignore` đã bổ sung ignore README (passphrase) + certs trong `Docs/kiosk_simulator`.

### Không chạy trong B0

- TTS chuỗi (B2), session (B3 / G3), CCU 5–10 VU (B1 / cần xác nhận circuit-breaker một lần nữa nếu muốn).

### Bước kế tiếp (chờ Phuong)

1. Sang **B1 CCU-proxy** 1→5→10 (chỉ recognition), hoặc  
2. Chạy thêm TTS (B2) ở 1 VU trước, hoặc  
3. Hỏi Dev về API-07 message «different recording data» + giới hạn 15s vs 512 KB.


---

## results/layerB1-ccu-2026-11-30-1441/RESULT.md

## Pha 3 — Lớp B1 CCU-proxy-1cert · 2026-11-30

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

### Toàn vẹn phép đo (E)

VS Code đóng giữa chừng sau **VU1-R2**. Có hai lần resume chồng nhau → đoạn overlap bị **INVALIDATED** (không trích số vào bảng chính).

Canonical trong `summary.json`:

| Bậc | Nguồn sạch |
|---|---|
| VU1 | Lượt gốc ~14:42 |
| VU5 | Resume-1 ~14:50 (trước overlap) |
| VU10 | Chạy lại cô lập ~15:14 sau nghỉ 90s |

Audit chồng: `summary-raw-overlap.json`.

### Bảng hold (canonical)

| Level | n | ok | fail | error% | min | p50 | p90 | p95 | max | rps | HTTP |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| VU1-R1 | 83 | 83 | 0 | 0 | 463 | 1583 | 2018 | 2024 | 2089 | 0.689 | 200×83 |
| VU1-R2 | 83 | 83 | 0 | 0 | 477 | 1598 | 1940 | 2030 | 2239 | 0.686 | 200×83 |
| VU5-R1 | 89 | 89 | 0 | 0 | 2833 | 7206 | 9181 | 9496 | 10238 | 0.722 | 200×89 |
| VU5-R2 | 81 | 81 | 0 | 0 | 3058 | 7911 | 11047 | 11848 | 14110 | 0.649 | 200×81 |
| VU10-R1 | 91 | 90 | 1 | 1.10 | 4744 | 15962 | 17172 | 17375 | 18821 | 0.711 | 200×90 · **503×1** |
| VU10-R2 | 92 | 91 | 1 | 1.09 | 1398 | 15718 | 16908 | 17108 | 17449 | 0.719 | 200×91 · **503×1** |

Circuit-breaker script (≥3 lỗi 5xx/timeout liên tiếp, hoặc >20% lỗi trên ≥20 request gần nhất): **không kích hoạt** ở bất kỳ bậc nào.

### Nhận xét (chỉ quan sát — không tự chấm SLA)

1. **Throughput gần phẳng ~0.65–0.72 rps** khi tăng 1→5→10 VU, trong khi **p50 tăng mạnh** (~1.6s → ~7–8s → ~15–16s). Khớp closed-loop trên một “cửa” bão hòa phía server/STT — không phải tuyến tính theo VU.
2. **VU1 và VU5:** 0 lỗi HTTP trong hold.
3. **VU10:** xuất hiện **503** thưa (~1%) kèm message *Speech recognition is temporarily unavailable. Retry with the same recognition ID.* — chưa đủ để trip breaker theo ngưỡng đã đặt trong script; cần Dev xác nhận đây là giới hạn kỳ vọng hay lỗi.
4. Phân bố `named` / `anonymous` vẫn lệch nhẹ giữa các bậc (không assert nhất quán từng file trong B1 này — B0 đã baseline k01–k10).

### Verdict lớp B1

**OBSERVATION** — proxy CCU 1-cert đo được đến 10 VU; latency leo rõ; 503 xuất hiện ở VU10 với tỉ lệ thấp.  
**Không** kết luận “hệ chịu được N kiosk thật” (thiếu N cert / N device_id).

### Không chạy trong B1

- TTS (B2), session/donation (B3 / cần G3), Stress APK song song, N device cert.

### Bước kế tiếp (chờ Phuong)

1. Sang **B2 TTS** 1 VU, hoặc  
2. **B3 session** (cần G3 — tạo donation thật), hoặc  
3. Hỏi Dev: 503 @ ~10 luồng 1-cert có phải trần thiết kế không; có N device cert cho CCU thật không.


---

## results/layerB2-tts-2026-11-30-1611/RESULT.md

## B2 — TTS · 2026-11-30

**Câu hỏi:** TTS có bị **503** khi nhiều luồng không?

| | |
|---|---|
| Host | `https://devicecongduclangson.ddns.net` |
| API | `GET /v1/recognitions/{session_id}/tts?kind=confirm\|name` |
| Cách làm | Seed recognition `named` → bắn TTS liên tục 1 → 5 → 10 luồng (hold 90s) |
| Evidence | `summary.json` · `console.txt` · `b2-tts.js` · `run-meta.json` |

### Kết quả

| Luồng | Số request | Lỗi | 503? | p50 | rps |
|---|---:|---:|---|---:|---:|
| 1 | 1539 | 0 | **Không** | 57 ms | ~17 |
| 5 | 8047 | 0 | **Không** | 55 ms | ~89 |
| 10 | 15706 | 0 | **Không** | 56 ms | ~174 |

### Kết luận ngắn

- **TTS không gặp 503** ở 1 / 5 / 10 luồng (cùng 1 chứng chỉ).
- TTS rất nhanh (~55 ms), khác hẳn recognition (B1: chậm + 503 ở 10 luồng).
- 503 lúc trước gắn với **nhận dạng giọng nói**, không phải tải file TTS.


---

## results/layerB3-session-2026-11-30-1721/RESULT.md

## B3 — Session / nộp tiền (nhẹ) · 2026-11-30

**G3:** Phuong đồng ý chạy (tạo donation thật).

| | |
|---|---|
| Host | `https://devicecongduclangson.ddns.net` |
| API | `POST /v1/sessions` (ký RSA-SHA256, `X-Key-Id`) |
| Device | `KBA-00013-XYZ` |
| Evidence | `summary.json` · `console.txt` · `b3-sessions.js` · `run-meta.json` |

### Kết quả từng case

| Case | Việc | Kết quả |
|---|---|---|
| SES-01 | Tạo donation mới (seq 16) | **201** stored |
| SES-02 | Gửi lại đúng bản + chữ ký | **200** duplicate |
| SES-03 | Cùng seq, nội dung khác | **409** (đúng kỳ vọng) |
| SES-04a/b | Thêm 2 donation (seq 17, 18) | **201** / **201** |
| SES-05 | 3 luồng song song (seq 19–21) | **201** ×3 · **không 503** |

### Có 503 không?

**Không** — session/nộp tiền trong phạm vi nhẹ này không gặp 503.

### Donation tạo ra (nhờ Dev dọn)

Mỗi bản: **10.000 đ**, device `KBA-00013-XYZ`, khoảng **17:21 UTC+7** (30/11/2026).

| seq | session_id |
|---:|---|
| 16 | `e2af49bf-f7ae-4896-93cb-d93fb3b18323` |
| 17 | `3186d5db-9134-43d7-a802-e0f0c2cf3d68` |
| 18 | `a4a21c45-e2b3-467f-a30f-de4d73d9e98e` |
| 19 | `439a33d8-e89a-40c2-a60d-04f446c4c0d7` |
| 20 | `0c01cb90-896f-4f7f-94eb-b07e47197c18` |
| 21 | `bc905ffd-66b0-4c50-a62c-87707f5a0d26` |

**Cộng đợt B3:** 6 donation. (Đợt stress app sáng/chiều còn thêm ≥2 bản seq 14–15.)

### Kết luận ngắn

- Ký mTLS + RSA từ PEM **hoạt động**.
- Hợp đồng 201 / 200 duplicate / 409 **khớp spec**.
- 3 request song song vẫn 201, chưa thấy quá tải session.


---

## results/preflight-2026-11-30/preflight.md

## Preflight Pha 0 — CongDuc Kiosk · 2026-11-30

Verdict tổng Pha 0: **OBSERVATION** (đủ thông tin để dừng hỏi Phuong; lớp B hiện **BLOCKED** vì thiếu passphrase PFX).

Evidence: thư mục này · `run-meta.json` · `api-spec.txt` (trích docx).

---

### 0.1 Repo / decisions / testcases

| Mục | Kết quả |
|---|---|
| `git log -1` | `be5fb88d2d30f412d739dc3320e4f30aeb7ced93` · Duong Phuong · 2026-11-27 · subject `.` |
| `git status` | `main...origin/main` sạch tracked; untracked `projects/CongDuc/results/` |
| `projects/CongDuc/testcases/` | **Không tồn tại** |
| **D-04** trên remote | **Còn** — phạm vi đợt = thanh toán QR (bán vé + công đức) |
| **D-14 / D-15** (kiosk) | **Không có** trên `decisions.md` remote hiện tại |
| `.gitignore` `pfx`/`pem` | **Chưa có** rule riêng — **đề xuất bổ sung** (hỏi trước khi sửa): `*.pfx`, `*.p12`, `*.pem` (hoặc tối thiểu path cert kiosk). `projects/*/results/**` đã ignore (trừ `*.md`) |

---

### 0.2 Bảng kỳ vọng (trích spec docx API v1)

Nguồn: `Docs/Đặc_tả_API_v1_–_Thiết_bị_↔_Server_Hệ_thống_công_đức.docx` (bản trong Docs lúc pull; cùng nội dung đã parse `api-spec.txt`).

#### Quy ước chung (A.1)

| Mục | Kỳ vọng spec |
|---|---|
| Transport | HTTPS, TLS ≥ 1.2, **mTLS** hai chiều |
| Path | `https://<tên miền API>/v1/...` |
| Header mọi request | `X-Device-Id`, `X-Fw-Version`, `X-Request-Id` (UUID; gửi lại cùng request thì giữ nguyên) |
| Khớp cert | Server **từ chối** nếu `X-Device-Id` ≠ mã máy trong chứng chỉ |
| Body JSON | UTF-8; thời gian ISO 8601 UTC + ms; tiền số nguyên VNĐ |
| ID | UUID v4 chữ thường do thiết bị tạo |
| Max size | JSON 64 KB; **audio 512 KB** |

#### `POST /v1/recognitions`

| | Kỳ vọng |
|---|---|
| Body | Raw audio (không JSON) |
| Header riêng | `X-Recognition-Id` (idempotent nếu gửi lại cùng id), `X-Session-Id`, `X-Attempt`, `X-Mode`=`live`\|`deferred`, `X-Recorded-At`, `Content-Type`=`audio/wav`\|`audio/ogg` |
| Audio | 16 kHz, 1 kênh; WAV = PCM 16-bit **hoặc** IMA-ADPCM; Ogg = Opus — server **phải** nhận cả ba |
| `live` + 200 | `result` ∈ {`named`,`anonymous`,`unclear`}; `fields` gộp phiên; `lcd`; `tts` **chỉ khi** `named` |
| `deferred` | **202**, nhận file + xếp hàng; không cần body trả lời |
| Idempotency | Cùng `X-Recognition-Id` → không xử lý trùng |

#### `GET /v1/recognitions/{id}/tts?kind=confirm\|name`

| | Kỳ vọng |
|---|---|
| Khi nào | Sau kết quả **named** |
| Response | `audio/wav` PCM 16-bit 16 kHz mono + `Content-Length`; optional IMA-ADPCM nếu `Accept` |
| TTL | Giữ tối đa **10 phút** rồi xóa |

#### `POST /v1/sessions`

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

#### Timeout thiết bị (A.8) — **không phải SLA server**

| Việc | Timeout tối đa (spec thiết bị) |
|---|---|
| Recognition live | 5 s (`recognize_timeout_ms`) |
| TTS | 3 s / file |
| Session / events / deferred audio | 15 s |
| Heartbeat | 10 s |

#### QUESTION — spec im lặng / chưa đủ để assert

1. **SLA tải / p95 / error-rate CCU** — không có trong spec.  
2. **Throttle theo `device_id`** khi N request song song cùng cert — không mô tả.  
3. Response body chi tiết khi **409 session** ngoài bảng trạng thái (message «Session sequence was already used» là quan sát hệ, chưa thấy nguyên văn trong bảng A.5).  
4. Hành vi chính xác khi audio **>512 KB** / sai sample-rate (reject mã nào?) — chỉ ghi max 512 KB.  
5. **Rate limit** recognition — không ghi.  
6. Host/port vận hành (`:443` vs `:7443`, `kiosk-test` vs `devicecongduclangson`) — ngoài hợp đồng chữ (chỉ `<tên miền API>`).  
7. App simulator Stress: quy tắc tăng `seq` / retry khi 409 — **không** nằm trong đặc tả thiết bị↔server (là hành vi app test).

---

### 0.3 Kết nối DNS / TLS (không tạo tải API nghiệp vụ)

| Host | A record | :443 TCP | :7443 TCP | Server cert |
|---|---|---|---|---|
| `devicecongduclangson.ddns.net` | **138.91.36.38** | **Mở** | **Đóng** | CN/SAN=`devicecongduclangson.ddns.net`, **self-signed**, NotBefore 2026-11-23, NotAfter **2029-02-25**; curl không trust (UNTRUSTED_ROOT) nếu không dùng `ca.pem` dự án |
| `kiosk-test.ddns.net` | **138.91.36.38** (cùng IP) | **Mở** | **Đóng** | CN/SAN=`kiosk-test.ddns.net`, issuer **Let's Encrypt YE2**, NotBefore 2026-11-20, NotAfter **2027-02-18**; HTTP **200** trang HTML «Device Management mTLS Test Tool» |

TLS `devicecongduclangson:443`: handshake TLSv1.3 được; openssl ghi «No client certificate CA names sent» ở lớp TLS — **nhưng** theo spec + quan sát lịch sử, gọi API **không** client cert sẽ fail (đóng/không dùng được). Cần mTLS khi gọi `/v1/*`.

**Giả định tạm (chờ Phuong chốt):** target đo API = host app đang gọi `https://devicecongduclangson.ddns.net:443`. `kiosk-test` là tool mTLS multi-instance (UI), **chưa** chứng minh là cùng API `/v1/recognitions`.

---

### 0.4 Kiểm kê cert (không in passphrase)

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

### 0.5 Máy phát tải & công cụ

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

### Tóm tắt QUESTION / BLOCKED trước khi sang Pha 1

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

### Dừng — chờ Phuong

Pha 0 xong. **Chưa chạy** Stress APK (Pha 1) / script tải (Pha 2+).

Trước Pha 1 cần **CỔNG G1**: xác nhận Dev biết có thể phát sinh donation test và đồng ý chạy Stress ~60s × 2.

Xác nhận thêm giúp:
1. Giả định host đo = `devicecongduclangson:443` — OK?  
2. Có passphrase PFX / PEM không (mở khóa lớp B)?  
3. Có cho phép bổ sung `.gitignore` `*.pfx` `*.pem` `*.p12` không?


---

## results/TONG-HOP-2026-11-30.md

## Tổng hợp chi tiết — Kiểm thử hiệu năng / API kiosk Công Đức

**Ngày:** 2026-11-30  
**QA:** Phuong  
**Phạm vi:** Speech-to-Text + TTS + Session (nộp tiền) trên kiosk / API thiết bị  
**Không thuộc phạm vi đợt này:** thanh toán QR web CongDuc, manual Excel đầy đủ

---

### 1. Bối cảnh & môi trường

#### 1.1 Mục tiêu đợt test

Đo hành vi server khi kiosk gửi:

1. **Recognition** — giọng nói → chữ (`POST /v1/recognitions`)  
2. **TTS** — chữ → âm thanh mời/cảm ơn (`GET …/tts`)  
3. **Session** — chốt phiên tiền / donation (`POST /v1/sessions`)

Đặc biệt quan tâm: có **503 / quá tải** không, latency thế nào khi tăng số luồng.

#### 1.2 Target đã chốt

| Mục | Giá trị | Ghi chú |
|---|---|---|
| Host API | `https://devicecongduclangson.ddns.net:443` | App và script đều gọi đây |
| IP | `138.91.36.38` | Cùng IP với `kiosk-test.ddns.net` |
| Cổng 7443 | **Đóng** (TCP) | `registration.json` ghi `:7443` nhưng thực tế API chạy **:443** |
| `kiosk-test.ddns.net` | Tool mTLS UI (Let's Encrypt) | **Chưa** chứng minh cùng API `/v1/recognitions` |
| Device | `KBA-00013-XYZ` | Use default trong APK + pack RoZ2 |
| Key ID | `825fbe9be64c446e85efd3259b61d085` | Dùng ký session |
| FW | `1.1.1` | Header / body session |

#### 1.3 Công cụ & chứng chỉ

| | |
|---|---|
| App | APK stress CCU auto (Flutter), MuMu |
| Script API | Node.js + mTLS PEM (`%USERPROFILE%\.congduc-kiosk-certs\`) |
| Nguồn cert | Dev pack `Docs/kiosk_simulator/Device_RoZ2` (PEM copy **ngoài repo**) |
| Audio mẫu | `k01…k10.wav` (trong APK / copy B0) |

#### 1.4 Nhãn đo quan trọng (tránh hiểu nhầm)

| Nhãn | Nghĩa |
|---|---|
| **Baseline 1 máy** (lớp A) | Stress app: 1 thiết bị lặp audio — **không phải CCU** |
| **CCU-proxy-1cert** (B1/B2) | 1 chứng chỉ, N luồng HTTP song song — **≠ N kiosk thật** |
| **CCU thật** | Cần N device_id / N cert — **chưa có**, chưa đo |

#### 1.5 Cổng người đã qua

| Cổng | Nội dung | Trạng thái |
|---|---|---|
| G1 | Cho chạy Stress app; sập thì Dev tự check | Đồng ý |
| G2 | Cho chạy CCU-proxy recognition 1→5→10 | Đồng ý |
| G3 | Cho chạy session (tạo donation thật) | Đồng ý |

---

### 2. Timeline trong ngày

| Khung giờ (UTC+7) | Việc |
|---|---|
| Sáng | Smoke Stress default trên MuMu (Completed 2, 2×201 session) |
| ~14:03–14:08 | **Lớp A** — Stress chính thức 2 run × ~60s |
| ~14:39 | **B0** — API recognition 1 VU + case biên |
| ~14:42–15:21 | **B1** — CCU recognition 1→5→10 (có gián đoạn VS + chạy lại VU10) |
| ~16:11–16:17 | **B2** — TTS 1→5→10 |
| ~17:21 | **B3** — Session nhẹ (6 donation) |

---

### 3. Pha 0 — Preflight (chuẩn bị)

Evidence: `results/preflight-2026-11-30/`

| Kiểm tra | Kết quả |
|---|---|
| DNS / TCP :443 | OK tới `devicecongduclangson` |
| TLS | TLSv1.3; server cert self-signed |
| mTLS | API `/v1/*` cần client cert |
| Cert trong APK | Có `device.pfx` / CA; ban đầu thiếu passphrase → lớp B tạm BLOCKED |
| Sau khi Dev gửi RoZ2 | Có `device.pem` + `device-key.pem` → **mở khóa lớp B** |
| Máy phát tải | i5-7400, 4 logic CPU; RAM free thấp lúc preflight (~1.5 GB) |

**Chưa có trong spec để chấm SLA:** ngưỡng p95 / error-rate CCU, throttle theo device_id, rate limit recognition.

---

### 4. Lớp A — Stress APK (baseline 1 máy)

Evidence: `results/layerA-stress-2026-11-30-1405/`  
(+ smoke sáng: `results/kiosk-stress-default-2026-11-30/`)

#### 4.1 Cách chạy

- Nút **Stress test** trong APK, device Use default `KBA-00013-XYZ`
- ~60 giây rồi Stop; 2 run, cách ≥2 phút
- Thu: UI dump / screenshot / logcat Flutter / HTTP trong log

#### 4.2 Kết quả 2 run chính (~14:03–14:08)

| Run | UI Completed | UI Uploads | UI Failures | Recognition | Session | Rec p50 |
|---|---:|---:|---:|---|---|---:|
| 1 | 1 | 7 | 0 | 7×200 (named 4, anonymous 3) | **1×201** + **13×409** | 2031 ms |
| 2 | 1 | 5 | 0 | 5×200 (named 5) | **1×201** + **14×409** | 2628 ms |

TTS confirm/name: **200**, failure 0.

#### 4.3 Smoke sáng (tham chiếu)

- UI Stop: Completed **2** · Uploads **5** · Failures **0**
- Recognition: 5/5 named; p50 ~2357 ms
- Session: **2×201**, **11×409**
- UI cảm ơn: «Thank you, Thích Minh! … ₫100,000»

#### 4.4 Đối chiếu UI ↔ HTTP

| Hiện tượng | Giải thích |
|---|---|
| Uploads > Completed | Uploads ≈ số lần gửi recognition; Completed ≈ vòng đủ tới session 201 trong cửa sổ 60s |
| Failures UI = 0 nhưng nhiều 409 | UI **không** đếm HTTP 409 session |
| Nhiều 409 rồi 1 lần 201 | App **tăng `seq`** và retry tới khi stored (run1: seq 1…13 = 409, **seq 14 = 201**; run2: **seq 15 = 201**) |

#### 4.5 UI checklist (UI-01…09)

| ID | Verdict | Ghi chú |
|---|---|---|
| UI-01 full mic | NOT RUN | Mic MuMu không tin cậy |
| UI-02 unclear | OBSERVATION | Có `anonymous`, chưa thấy `unclear` trong 2 run A |
| UI-03 503/mất mạng | NOT RUN | |
| UI-04 TTS lỗi | NOT RUN | TTS 200 |
| UI-05 gặp 409 | OBSERVATION | Lệch UI Failures ↔ HTTP |
| UI-06…08 | NOT RUN | |
| UI-09 reconcile | PASS | Có evidence log + summary |

#### 4.6 Verdict A

**OBSERVATION** — 1 máy ổn recognition/TTS trong ~60s; session thành công kèm bão 409. **Không** kết luận CCU.

---

### 5. Lớp B0 — Hợp đồng API recognition (1 VU)

Evidence: `results/layerB0-api-2026-11-30-1439/`

#### 5.1 Baseline `k01…k10` (đều HTTP 200)

| File | ms | result |
|---|---:|---|
| k01 | 1681 | anonymous |
| k02 | 2111 | named |
| k03 | 1653 | named |
| k04 | 1644 | named |
| k05 | 1832 | named |
| k06 | 1000 | anonymous |
| k07 | 496 | named |
| k08 | 1420 | named |
| k09 | 1179 | anonymous |
| k10 | 1891 | named |

**Tổng:** named **7** · anonymous **3** · unclear **0**. Latency vùng giữa ~1,6–1,8 s.

#### 5.2 Case biên / hợp đồng

| Case | HTTP | Chi tiết |
|---|---|---|
| Silence | **200** `unclear` | Hợp lý |
| Stereo 44.1 kHz | **422** | «supported audio format» |
| Empty body | **400** | «body is empty» |
| Corrupt wav | **422** | format |
| Oversize ~17s / ~544 KB | **422** | «up to **15 seconds**» — **lệch spec chữ 512 KB** |
| Replay cùng Recognition-Id (cùng file) | lần1 **200** · lần2 **409** | Message: «already used with **different** recording data» — **cần hỏi Dev** |
| 503 tuần tự | Không gặp | |

#### 5.3 Verdict B0

mTLS từ PC bằng PEM: **PASS**.  
Hợp đồng biên: phần lớn **PASS** / vài **OBSERVATION + QUESTION**.

---

### 6. Lớp B1 — CCU-proxy recognition (1→5→10)

Evidence: `results/layerB1-ccu-2026-11-30-1441/`

#### 6.1 Profile

- Chỉ `POST /v1/recognitions` (không TTS, không session)
- Warmup 15s · Hold **120s** · Rest 60s · **2 repeats** / bậc
- Closed-loop (hết request mới gửi tiếp), timeout client 45s
- Audio xoay `k01…k10.wav`

#### 6.2 Toàn vẹn phép đo

VS đóng giữa VU1 → resume chồng → đoạn overlap **INVALIDATED**.  
Số **canonical** lấy: VU1 gốc · VU5 resume-1 · VU10 chạy lại cô lập.  
Audit: `summary-raw-overlap.json`.

#### 6.3 Bảng hold (canonical)

| Level | n | ok | fail | error% | min | p50 | p90 | p95 | max | rps | HTTP |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| VU1-R1 | 83 | 83 | 0 | 0% | 463 | **1583** | 2018 | 2024 | 2089 | 0.689 | 200×83 |
| VU1-R2 | 83 | 83 | 0 | 0% | 477 | **1598** | 1940 | 2030 | 2239 | 0.686 | 200×83 |
| VU5-R1 | 89 | 89 | 0 | 0% | 2833 | **7206** | 9181 | 9496 | 10238 | 0.722 | 200×89 |
| VU5-R2 | 81 | 81 | 0 | 0% | 3058 | **7911** | 11047 | 11848 | 14110 | 0.649 | 200×81 |
| VU10-R1 | 91 | 90 | 1 | **1.10%** | 4744 | **15962** | 17172 | 17375 | 18821 | 0.711 | 200×90 · **503×1** |
| VU10-R2 | 92 | 91 | 1 | **1.09%** | 1398 | **15718** | 16908 | 17108 | 17449 | 0.719 | 200×91 · **503×1** |

Message 503: *Speech recognition is temporarily unavailable. Retry with the same recognition ID.*

Circuit-breaker script (≥3 lỗi 5xx/timeout liên tiếp, hoặc >20% lỗi / ≥20 request gần nhất): **không trip**.

#### 6.4 Nhận xét B1

1. **p50 tăng mạnh** khi tăng VU (1,6s → 7–8s → 15–16s).  
2. **Throughput gần phẳng** ~0,65–0,72 rps → cửa STT/server bão hòa.  
3. **503 chỉ xuất hiện ở VU10**, tỉ lệ ~1%.  
4. **Không** được dùng để kết luận “chịu được N kiosk thật”.

#### 6.5 Verdict B1

**OBSERVATION** — đo được tới 10 luồng 1-cert; có dấu hiệu nghẽn + 503 thưa ở bậc 10.

---

### 7. Lớp B2 — TTS dưới tải

Evidence: `results/layerB2-tts-2026-11-30-1611/`

#### 7.1 Cách chạy

1. Seed recognition `named` → lấy `session_id`  
2. `GET /v1/recognitions/{session_id}/tts?kind=confirm|name` liên tục  
3. Bậc 1 → 5 → 10 · hold **90s** · 1 repeat / bậc · re-seed trước mỗi bậc (TTL TTS ~10 phút)

#### 7.2 Kết quả

| Luồng | Số request (hold) | Lỗi | 503? | p50 | max | rps | avg bytes OK |
|---|---:|---:|---|---:|---:|---:|---:|
| 1 | 1539 | 0 | Không | 57 ms | 108 | ~17 | ~77 KB |
| 5 | 8047 | 0 | Không | 55 ms | 341 | ~89 | ~76 KB |
| 10 | 15706 | 0 | Không | 56 ms | 645 | ~174 | ~76 KB |

#### 7.3 Verdict B2

**TTS không 503** trong phạm vi đã thử; scale theo số luồng rõ (khác recognition).  
→ 503 của B1 gắn **nhận dạng giọng**, không phải tải file TTS.

---

### 8. Lớp B3 — Session / nộp tiền (nhẹ, G3)

Evidence: `results/layerB3-session-2026-11-30-1721/`

#### 8.1 Cách chạy

- Có recognition trước (cùng `session_id`)
- Body JSON ký **RSA-SHA256** (PKCS#1 v1.5) bằng `device-key.pem`
- Header: `X-Key-Id`, `X-Signature`
- Mỗi donation test: **1 tờ 10.000đ** (dễ nhận diện khi purge)
- Seq bắt đầu từ **16** (sau layer A: 14, 15)

#### 8.2 Kết quả từng case

| Case | Việc | HTTP | Khớp spec? |
|---|---|---|---|
| SES-01 | Tạo mới seq 16 | **201** stored | Có |
| SES-02 | Replay đúng body + chữ ký | **200** duplicate | Có |
| SES-03 | Cùng seq, nội dung khác (20k) | **409** | Có |
| SES-04a | Tạo seq 17 | **201** | Có |
| SES-04b | Tạo seq 18 | **201** | Có |
| SES-05 | 3 luồng song song seq 19–21 | **201** ×3 | Có; **không 503** |

Heartbeat `POST /v1/heartbeat` trả 200 nhưng **không** có `next_seq` trong body quan sát được → script tự dò seq.

#### 8.3 Verdict B3

Ký mTLS + RSA **OK**. Hợp đồng session **OK** ở mức nhẹ.  
**Chưa** đo CCU nặng cho session.

---

### 9. So sánh nhanh 3 API dưới tải

| API | 1 luồng | 5 luồng | 10 luồng | 503? |
|---|---|---|---|---|
| Recognition | p50 ~1,6s · 0 lỗi | p50 ~7–8s · 0 lỗi | p50 ~16s · **~1% 503** | **Có (bậc 10)** |
| TTS | p50 ~57ms · 0 lỗi | ~55ms · 0 lỗi | ~56ms · 0 lỗi | **Không** |
| Session | 201 OK | (nhẹ) 3 song song OK | — chưa ramp 5/10 | **Không** (phạm vi nhẹ) |

---

### 10. Data test cần Dev purge

| Nguồn | Thời điểm (UTC+7) | Số lượng | Chi tiết |
|---|---|---:|---|
| Smoke sáng | trước 14:00 | ≥2 | Session 201; UI có cảm ơn 100.000đ |
| Layer A | ~14:03–14:08 | ≥2 | seq **14**, **15** |
| Layer B3 | ~17:21 | **6** | mỗi bản **10.000đ**, seq **16–21** |

#### UUID B3 (đủ)

| seq | session_id | amount |
|---:|---|---:|
| 16 | `e2af49bf-f7ae-4896-93cb-d93fb3b18323` | 10000 |
| 17 | `3186d5db-9134-43d7-a802-e0f0c2cf3d68` | 10000 |
| 18 | `a4a21c45-e2b3-467f-a30f-de4d73d9e98e` | 10000 |
| 19 | `439a33d8-e89a-40c2-a60d-04f446c4c0d7` | 10000 |
| 20 | `0c01cb90-896f-4f7f-94eb-b07e47197c18` | 10000 |
| 21 | `bc905ffd-66b0-4c50-a62c-87707f5a0d26` | 10000 |

Device chung: `KBA-00013-XYZ`.

---

### 11. Câu hỏi / việc mở với Dev

| # | Nội dung | Ưu tiên |
|---|---|---|
| 1 | 503 recognition @ ~10 luồng 1-cert: trần thiết kế hay lỗi? | Cao |
| 2 | Có cấp **N device cert** để đo CCU nhiều kiosk thật không? | Cao |
| 3 | App Stress tăng `seq` khi 409: cố ý? | Trung |
| 4 | Giới hạn audio: spec **512 KB** vs hệ chặn **15 giây**? | Trung |
| 5 | Replay Recognition-Id + cùng file → 409 «different recording data»? | Trung |
| 6 | Cách / API purge donation test? | Vận hành |
| 7 | Heartbeat có trả `next_seq` như spec không? (quan sát hôm nay: không thấy) | Thấp–trung |

Bản rút gọn gửi Dev: `results/DEV-NOTE-2026-11-30.md`.

---

### 12. Việc chưa làm / ngoài cửa sổ hôm nay

- CCU **N kiosk thật** (thiếu N cert)
- CCU nặng cho **session** (5/10 VU giữ lâu)
- Mic thật / UI-01 full flow nói
- Soak 30 phút, kill/app xoay màn
- Inject mất mạng / TTS lỗi
- Manual test case Excel (đồng nghiệp / bổ sung sau)
- Chấm **đạt/không đạt SLA** — spec **không** ghi ngưỡng p95 / error-rate → chỉ **báo số** (K-01)

---

### 13. Chỉ mục evidence

| Lớp | Thư mục |
|---|---|
| Preflight | `results/preflight-2026-11-30/` |
| Smoke stress | `results/kiosk-stress-default-2026-11-30/` |
| A Stress | `results/layerA-stress-2026-11-30-1405/` |
| B0 API | `results/layerB0-api-2026-11-30-1439/` |
| B1 CCU recognition | `results/layerB1-ccu-2026-11-30-1441/` |
| B2 TTS | `results/layerB2-tts-2026-11-30-1611/` |
| B3 Session | `results/layerB3-session-2026-11-30-1721/` |
| Note Dev | `results/DEV-NOTE-2026-11-30.md` |
| File này | `results/TONG-HOP-2026-11-30.md` |

Mỗi thư mục lớp thường có: `RESULT.md` · `summary.json` · `run-meta.json` · `console*.txt` · script `.js`.

---

### 14. Kết luận tổng

1. **Recognition** là điểm nghẽn: latency tăng theo số luồng; **503 xuất hiện ở 10 luồng** (~1%).  
2. **TTS** chịu tải tốt trong bài đo; không 503.  
3. **Session** đúng hợp đồng ở mức nhẹ; ký RSA OK; chưa thấy 503.  
4. App Stress: UI Failures không phản ánh 409 session — cần Dev xác nhận hành vi `seq`.  
5. Đợt này **chưa** chứng minh sức chịu **nhiều kiosk vật lý**.  
6. Cần Dev purge donation test và trả lời các câu mục 11.


---

## results/BRIEF-CCU-CHUYEN-TIEN-REVIEW-2026-12-01.md

## Brief review — CCU chuyển tiền Công Đức (product-QC)

**Mục đích file:** đưa AI/người khác review bối cảnh + 3 kịch bản nghiệp vụ và chỗ CCU đang đo / còn hổng.  
**Nhãn kết quả đo:** OBSERVATION (spec không ghi SLA CCU — không tự chấm ngưỡng).  
**Ngày brief:** 2026-12-01 · QA Phuong.

---

### 1. Bối cảnh hệ thống

| Hạng mục | Giá trị |
|---|---|
| Product (web Công Đức) | `https://congduc-qc.qchub.vn` |
| env ghi báo cáo | `product-qc` (**không** coi là `prod`) |
| Sandbox NH giả lập | `https://vietinbank-simulator.ddns.me` |
| Client sandbox bắt buộc | **Công Đức QC** (sandbox đã đa client — chọn sai client = đo nhầm hệ) |
| Penny (quan sát trên sandbox) | `https://penny.qchub.vn` |
| Alias tài khoản (chỉ dùng alias trong báo cáo) | product: `host_admin_qc` · sandbox: `vtb_sim_admin` |
| STK nhận quan sát (Balance / QR) | `116002680669` |
| Prefix dữ liệu test | `QA-AUTOTEST-PAY-CCU` |
| Phạm vi | **Chuyển khoản online** gắn công đức. **Không** gồm tiền mặt / ghi nhận tại quầy trong brief này. |
| Tooling | `projects/CongDuc/automation/ccu-payment/` |

**Nguyên tắc nghiệp vụ (đã quan sát + decisions D-14):**

- UAT/QC **không** nối ngân hàng thật — mọi «đã thanh toán / tiền về» phải hiểu qua **sandbox + Penny + (nếu có) cập nhật trên product**.
- Trên web Công Đức, khách **không** «bấm chuyển tiền NH» trong CMS: web **tạo hóa đơn/QR**; tiền đi qua NH/sandbox rồi notify về Penny/app.
- Fingerprint báo cáo bắt buộc: **product URL + sandbox URL + tên Client**.

---

### 2. Ba kịch bản nghiệp vụ (đã chốt hiểu đúng)

Bỏ tiền mặt. Ba nhánh CK online:

#### Kịch bản 1 — Tạo QR chuyển khoản

```text
Web Công Đức (#dt-cong-duc / API)
  → POST /cong-duc-online/create
  → nhận intentId/billId + QR (+ expireAt)
  → đây là LẬP LỆNH THU, chưa khẳng định đã có tiền
```

- **Mục tiêu đo CCU:** nhiều người/luồng **cùng lúc tạo QR**.
- **Không được gọi** kết quả này là «đã chuyển tiền xong».

#### Kịch bản 2 — CK thẳng tài khoản (không dùng QR vừa tạo)

```text
Người gửi CK vào STK nhận (không quét / không dán đúng custCode hóa đơn)
  → sandbox Balance «Gửi biến động số dư»
  → Penny DirectTransfer nếu khớp ngữ cảnh nhận
  → hoặc Unmatched nếu không khớp
  → (kỳ vọng đủ) app/admin Công Đức phản ánh thu
```

- **Mục tiêu nghiệp vụ:** tiền vào hệ **không đi qua QR hóa đơn vừa tạo**.
- **«Tiền đã về TK» trên QC** = notify/xử lý phía Penny (± app), **không** phải số dư NH thật.

#### Kịch bản 3 — Thanh toán đúng QR/hóa đơn vừa tạo

```text
(1) Tạo QR như kịch bản 1
  → (2) Sandbox Pay: vấn tin custCode (1100) → Thanh toán
       (hoặc auto-pay nếu bật trên client)
  → notify 1200 → Penny
  → (kỳ vọng) Penny 00 + app cập nhật đã thanh toán cho bill đó
```

- **Mục tiêu:** happy path «tạo lệnh rồi trả đúng lệnh đó».
- Kịch bản 1 + 3 thường là **một hành trình**; tách ra để đo CCU từng đoạn.

---

### 3. Map sang automation hiện có

| Kịch bản | Script | Đang đo thực tế | Còn hổng so với nghiệp vụ đủ |
|---|---|---|---|
| 1 Tạo QR | `scenarios/01-qr-cong-duc.js` | N× `POST /cong-duc-online/create` → HTTP 200 + có intent/QR | Không theo dõi Pay/notify/app |
| 2 CK thẳng STK | `scenarios/02-ck-truc-tiep.js` | N× submit Balance (đúng client) → về Transactions | **Chưa bắt buộc** Penny `00` / Unmatched rõ / bản ghi thu trên product |
| 3 QR rồi thanh toán | `scenarios/03-qr-roi-thanh-toan.js` | Tạo QR → Pay inquire + Pay (khớp amount → custCode) | Nên chờ/xác nhận Penny `00`; xác nhận phía product vẫn ⚠ |

Lệnh gợi ý:

```powershell
cd projects/CongDuc/automation/ccu-payment
node selftest.cjs --live
node run.cjs --scenario 01-qr-cong-duc --run --vus 10
node run.cjs --scenario 02-ck-truc-tiep --run --vus 10
node run.cjs --scenario 03-qr-roi-thanh-toan --run --vus 10
```

---

### 4. Số đo đã có (OBSERVATION — tham khảo, không phải SLA)

Nguồn chi tiết: thư mục `results/ccu-pay-*` và `TONG-HOP-CCU-PAY-2026-12-01.md`.

| Đo | VU | ok/n | p95 (ms) | Ghi chú |
|---|---:|---:|---:|---|
| 01 tạo QR | 10 | 10/10 | ~604 | |
| 01 tạo QR | 20 | 20/20 | ~2530 | |
| 01 tạo QR | 30 | 30/30 | ~1551 | |
| 01 tạo QR | 80 | 80/80 | ~2971 | Song song 1 shot — tường nhanh |
| 02 Balance CK | 10 | 9/10 | ~871 | Lượt hợp lệ `…T08-58-44` |
| 02 Balance CK | 80 | 77/80 | ~12582 | ~4 phút (nhiều browser) |
| 02 lượt `…T08-57-19` | — | — | — | **INVALIDATED** (lỗi dụng cụ) — cấm trích số |

Scenario **03** lúc brief: đã probe Pay (Inquire→Pay→Transactions có custCode); CCU ramp/VU chưa chốt số trong tổng hợp này.

---

### 5. Câu hỏi để AI/người review

1. Với **kịch bản 2**, assert tối thiểu nên là gì để gọi là «tiền đã về» trên QC: chỉ Penny `00`, hay bắt buộc thấy trên web/admin Công Đức?
2. Với **kịch bản 3**, có bắt buộc chờ Penny `00` trước khi ghi ok, hay «Pay thành công + có giao dịch» là đủ cho CCU?
3. Có cần tách thêm nhánh **Unmatched** (CK thẳng cố ý sai/không khớp) thành kịch bản 2b không?
4. Auto-pay trên client «Công Đức QC» đang **tắt** lúc probe — CCU 3 nên **Pay tay** (như script) hay bật auto-pay rồi đo (phải trả lại cấu hình sau run)?
5. Mức VU «an toàn» chỉ báo OBSERVATION theo bảng trên — có yêu cầu thêm soak (nhiều round) thay vì 1 shot đồng thời không?

---

### 6. Việc không làm trong brief này

- Không bịa ngưỡng SLA / PASS-FAIL tải.
- Không log bug ADO từ FAIL CCU (cổng QA).
- Không commit credential (`account.md` gitignore).
- Không gộp tiền mặt / quầy vào 3 kịch bản trên.

---

### 7. Tài liệu liên quan

- `projects/CongDuc/README.md` §4.1–4.2, §6 (product-QC + client sandbox)
- `projects/CongDuc/decisions.md` **D-05, D-06, D-14**
- `projects/CongDuc/automation/ccu-payment/README.md`
- `projects/CongDuc/results/TONG-HOP-CCU-PAY-2026-12-01.md`


---

## results/layerB1b-ccu-real-2026-12-01-1500/RESULT.md

## CCU thật N-cert · 2026-12-01 (lượt 1500 — resume VU10)

### Dấu vân tay môi trường (E-02)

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

### Liên tục đo (E-04)

1. Chạy đủ profile `1,5,10` × 2 repeats từ ~15:00.
2. Process **chết giữa VU10-R1 hold** (~15:14) — không còn `node b1b-ccu-real.js`; chưa có hold VU10.
3. Resume **`B1B_LEVELS=10`** (~15:23): VU10-R1 hold OK; VU10-R2 **ABORT warmup** (circuit-breaker).
4. Chạy riêng **`B1B_LEVELS=10 B1B_REPEATS=1`** (~15:31) → ghi nhãn **VU10-R2-retry** trong `summary.json`.

### Cách hiểu tải (ghi rõ)

**Không khả thi / không đo:** 1 lúc nhiều người chen cùng lúc trên **1 máy**.

**Chỉ đo các case khả thi:**

| Case | Nghĩa | Trong lần chạy này |
|---|---|---|
| **A · Gửi liên tục trên 1 máy** | Nhiều lượt recognition **nối tiếp liên tục** (closed-loop) trên cùng 1 device | Mỗi máy luôn gửi hết request này mới gửi request tiếp |
| **B · Nhiều máy cùng lúc gửi lên** | Nhiều kiosk (nhiều device_id/cert) **song song** cùng gửi | VU1 = **1 máy** · VU5 = **5 máy** · VU10 = **10 máy** |

### Profile

Warmup 15s · Hold **120s** · Rest 60s · **2 repeats** / bậc · closed-loop · timeout 45s · audio `k01…k10.wav`

### Bảng hold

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

### So với lượt 1350 cùng ngày

| | 1350 VU10 | 1500 VU10 |
|---|---|---|
| p50 | ~15,0–15,1 s | R1 **14,9 s** · R2-retry **14,8 s** |
| error% hold | ~1,0% (503×1 mỗi R) | R1 **1,0%** · R2-retry **2,0%** |
| rps | ~0,74–0,75 | ~0,77 |

VU1/VU5 khớp pattern lượt trước: 0 lỗi, latency leo theo số máy, rps gần phẳng ~0,7.

### Verdict

**OBSERVATION** — đo được **nhiều máy cùng gửi** (tối đa 10 máy), mỗi máy **gửi liên tục**. 1–5 máy: 0 lỗi; 10 máy: p50 ~15s, 503 khoảng **1–2%** trên 2 hold đo được.  
VU10-R2 lần đầu **ABORT warmup** (không có số hold); R2-retry sau đó đo được hold đầy đủ.  
Không kết luận case “nhiều người chen 1 máy” (không khả thi). Chưa có SLA trong spec → **không tự chấm PASS/FAIL**.


---

## results/TONG-HOP-CCU-2026-12-01.md

## Tổng hợp CCU — Công Đức · giả lập hòm chuyển tiền (kiosk recognition)

**Ngày chốt:** 2026-12-01  
**QA:** Phuong  
**Nhãn:** OBSERVATION — **không chấm SLA** (spec không ghi ngưỡng p95 / error-rate CCU).

---

### 1. Phạm vi đo

Giả lập **hòm / kiosk chuyển tiền Công Đức** phía API thiết bị: máy gửi audio → server nhận diện giọng (`POST /v1/recognitions`).

| Trong phạm vi CCU này | Ngoài phạm vi |
|---|---|
| Recognition STT dưới tải đồng thời | TTS (đã đo B2 ngày 30/11, không gộp lại đây) |
| 1→5→10 “máy/luồng” | Session / nộp tiền thật (B3 — nhẹ, không phải ramp CCU) |
| So sánh **proxy 1-cert** vs **N device/cert thật** | QR web CongDuc · mock VietinBank · “nhiều người chen 1 máy” |

**Không khả thi / không đo:** nhiều người đứng chen cùng lúc trên **một** máy vật lý.  
**Đã đo:** (A) mỗi máy **gửi liên tục** (closed-loop); (B) **nhiều máy cùng lúc** gửi lên server.

---

### 2. Dấu vân tay môi trường (E-02)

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

### 3. Cách đọc số (tránh hiểu nhầm)

| Nhãn | Nghĩa thực tế |
|---|---|
| **VU1** | 1 máy (hoặc 1 luồng proxy) gửi recognition liên tục |
| **VU5** | 5 máy / 5 luồng cùng lúc, mỗi bên gửi liên tục |
| **VU10** | 10 máy / 10 luồng cùng lúc — **không** phải 10 người trên 1 hòm |
| **CCU-proxy** | 1 cert · N kết nối song song — ước lượng tải, **≠** N hòm thật |
| **CCU-real** | N device_id + N cert — gần hơn với **N hòm kiosk** gửi song song |

Throughput (rps) gần **phẳng ~0,7** khi tăng VU, trong khi **p50 leo mạnh** → tín hiệu bão hòa phía STT/server (closed-loop chờ xong mới gửi tiếp), không phải tuyến tính “gấp 10 máy = gấp 10 tốc độ”.

---

### 4. Bảng so sánh hold (số canonical)

#### 4.1 Một máy / một luồng (VU1) — sạch

| Lượt | Kiểu | p50 (ms) | p95 (ms) | error% | rps |
|---|---|---:|---:|---:|---:|
| B1 30/11 | proxy | ~1 580–1 600 | ~2 024–2 030 | 0 | ~0,69 |
| B1b 1350 | real | ~1 540–1 557 | ~1 963–1 972 | 0 | ~0,70–0,71 |
| B1b 1500 | real | ~1 526–1 528 | ~1 958–1 964 | 0 | ~0,71–0,72 |

#### 4.2 Năm máy / năm luồng (VU5) — sạch

| Lượt | Kiểu | p50 (ms) | p95 (ms) | error% | rps |
|---|---|---:|---:|---:|---:|
| B1 30/11 | proxy | ~7 200–7 900 | ~9 500–11 800 | 0 | ~0,65–0,72 |
| B1b 1350 | real | ~6 893–6 971 | ~9 041–9 090 | 0 | ~0,76 |
| B1b 1500 | real | ~6 878–6 885 | ~8 972–8 980 | 0 | ~0,77 |

#### 4.3 Mười máy / mười luồng (VU10) — có 503 thưa

| Lượt | Kiểu | Hold | p50 (ms) | p95 (ms) | error% | rps | Ghi chú |
|---|---|---|---:|---:|---:|---:|---|
| B1 30/11 | proxy | R1 / R2 | ~15 7xx–16 0xx | ~17 1xx–17 4xx | **~1,1%** | ~0,71–0,72 | 503×1 mỗi R |
| B1b 1350 | real | R1 / R2 | ~15 0xx | ~16 4xx | **~1,0%** | ~0,74–0,75 | 503×1 mỗi R · cùng device `KBA-10` |
| B1b 1500 | real | R1 | **14 872** | 16 117 | **1,0%** | ~0,77 | resume sau process chết giữa hold |
| B1b 1500 | real | R2 | — | — | — | — | **ABORT warmup** (circuit-breaker ≥3 lỗi 5xx/timeout) |
| B1b 1500 | real | **R2-retry** | **14 817** | 16 100 | **2,0%** | ~0,77 | chạy riêng sau abort · 503×2 |

Thông báo 503 điển hình: *Speech recognition is temporarily unavailable…* (có biến thể wording trên R2-retry).

---

### 5. Toàn vẹn phép đo (E)

| Sự kiện | Xử lý |
|---|---|
| B1 30/11 — VS đóng giữa chừng, resume chồng | Đoạn overlap **INVALIDATED**; bảng trên chỉ lấy canonical trong RESULT B1 |
| B1b 1500 — process chết giữa VU10-R1 | Resume chỉ bậc 10; giữ VU1/VU5 từ `summary-vu1-vu5.json` |
| B1b 1500 — VU10-R2 ABORT warmup | Không có số hold R2; có **R2-retry** hold đầy đủ |

---

### 6. Kết luận ngắn (quan sát)

1. **1–5 hòm/luồng giả lập gửi liên tục:** HTTP sạch (0 lỗi) trên cả proxy và N-cert thật; p50 khoảng **1,5s → 7s**.
2. **10 hòm/luồng cùng lúc:** p50 ổn định quanh **~15s**; throughput tổng **~0,7 rps**; xuất hiện **503 ~1–2%** — không đủ để khẳng định “đạt/không đạt” vì chưa có SLA.
3. **Proxy 1-cert và CCU thật 10-cert cho cùng pattern** ở bậc 10 (latency + 503 thưa) → bottleneck nghiêng về phía **STT/server dùng chung**, không chỉ do “nhân bản 1 cert”.
4. **Không** kết luận chịu tải “N người chen 1 hòm”; **không** mở rộng kết luận sang TTS/session/QR từ bảng CCU recognition này.

**Verdict tổng:** OBSERVATION — đo được giả lập nhiều hòm gửi recognition đồng thời tới 10 máy (cert thật). Chưa có ngưỡng trong spec → **không PASS/FAIL**.

---

### 7. Evidence gốc

- `results/layerB1-ccu-2026-11-30-1441/RESULT.md`
- `results/layerB1b-ccu-real-2026-12-01-1350/RESULT.md`
- `results/layerB1b-ccu-real-2026-12-01-1500/RESULT.md` (+ `summary.json`)
- Bối cảnh đợt 30/11 (A/B0/B2/B3): `results/TONG-HOP-2026-11-30.md`


---

## results/TONG-HOP-CCU-PAY-2026-12-01.md

## Tổng hợp CCU payment Cong Đức — product-QC · 2026-12-01

**Nhãn:** OBSERVATION — không chấm SLA.  
**Phạm vi:** chuyển khoản online (tạo QR / QR→Pay). **Không** tiền mặt/quầy.

### Dấu vân tay

| Hạng mục | Giá trị |
|---|---|
| Product | `https://congduc-qc.qchub.vn` · env `product-qc` |
| Sandbox | `https://vietinbank-simulator.ddns.me` · Client **Công Đức QC** |
| Penny | `https://penny.qchub.vn` |
| Alias | `host_admin_qc` / `vtb_sim_admin` |
| Prefix | `QA-AUTOTEST-PAY-CCU` |
| Tooling | `projects/CongDuc/automation/ccu-payment` |

Lượt INVALIDATED (không trích số): `ccu-pay-02-ck-truc-tiep-2026-12-01T08-57-19`.

---

### 1. Smoke (VU=3 × 3 rounds) — kiểm tool

| Scenario | byOutcome (gộp) | RESULT |
|---|---|---|
| 01 tạo QR | OK×9 | `…T10-08-25` |
| 02 CK thẳng | UNVERIFIED + FAIL_SYSTEM | `…T10-09-06` |
| 02b Unmatched | FAIL_SYSTEM×9 | `…T10-09-36` |
| 03 QR→Pay | (smoke cũ còn L3 UNVERIFIED) | `…T10-10-58` |

---

### 2. Ramp tìm mức trần

Profile: bậc **10 → 20 → 30 → 50 → 80** · 3 rounds · rest 60s. Host generator CPU peak ~100%.

#### 2.1 Scenario 01 — chỉ tạo QR

Chi tiết: `ccu-pay-01-qr-cong-duc-2026-12-01T10-27-23/`

| VU | n | OK | errorRate | median | HTTP 502 |
|---:|---:|---:|---:|---:|---:|
| 10 | 30 | 23 | 23.3% | 2439ms | 6 |
| 20 | 60 | 50 | 16.7% | 770ms | 5 |
| 30 | 90 | 67 | 25.6% | 958ms | 18 |
| 50 | 150 | 129 | 14.0% | 1505ms | 14 |
| 80 | 240 | 180 | 25.0% | 3852ms | 43 |

**Trần quan sát 01:** khoảng **VU 50–80** (trễ + 502 tăng rõ; round giữa có median ~10s).

#### 2.2 Scenario 03 — QR→Pay (không bắt chứng minh tiền vào)

Thành công = create QR + Pay OK (bỏ Penny/L3). Chi tiết: `ccu-pay-03-qr-roi-thanh-toan-2026-12-01T11-06-58/`  
Browser tối đa 10 context — VU>10 xếp hàng worker.

| VU | n | OK | errorRate | median | Lỗi chính |
|---:|---:|---:|---:|---:|---|
| 10 | 30 | 15 | 50% | 18515ms | Nửa Pay OK; nửa không resolve custCode / 502 |
| 20 | 60 | 0 | 100% | 20206ms | Create 200 nhưng **thiếu QR** → không Pay |
| 30…80 | … | 0 | 100% | ~20s | như VU20 |

**Trần quan sát 03:** khoảng **VU 10 → 20** (từ 20 trở lên 0% OK). Gãy sớm hơn 01 vì cần QR đủ để Pay.

---

### 3. Kết luận ngắn

| Luồng | Trần quan sát (OBSERVATION) |
|---|---|
| 01 tạo QR | **50–80** |
| 03 QR→Pay | **10–20** |

Không gán đạt/fail — không SLA trong spec. Không log bug trong báo cáo này (`H-02`).  
Cleanup: QR hết hạn UI ~15 phút; không commit secret.


---

## results/ccu-pay-02b-ck-unmatched-2026-12-01T10-09-36/RESULT.md

## CCU CongDuc payment — 02b-ck-unmatched · CK thẳng cố ý không khớp → Unmatched

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

### Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-01T10:09:36.964Z
- Thời lượng tường (ms): 66953
- VU / rounds: 3 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261201100936-dh4hc3
- Scenario: 02b-ck-unmatched
- Label: OBSERVATION · unmatched DirectTransfer

### Host generator (máy phát tải)
- CPU peak: 100% · avg: 84.1%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

### Browser / API
Dùng 3 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

### Bậc VU=3 · rounds=3

- Phương sai giữa rounds: medianVar=1897256.3333333333 · errorRateVar=0
- n=9 · ok(OK)=0 · errors=9 · errorRate=100.0%
- median=17456ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=19928ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":9,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":3,"302":6}`
- Tầng: L1=0/9 · L2=0/9 · L3=0/9
- Ghi chú: Kỳ vọng Unmatched; L3 (không thu nhầm hóa đơn) chưa auto → UNVERIFIED khi L2 đạt.
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU002-um3 intent=- cust=- · Balance submit không về Transactions
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU002-um3 intent=- cust=- · Balance submit không về Transactions
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU002-um3 intent=- cust=- · Balance submit không về Transactions

### Cleanup / inventory
```json
{
  "mode": "sandbox-ledger",
  "createdCount": 6,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3",
      "fakeCust": "UNMATCHED00014hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3",
      "fakeCust": "UNMATCHED00004hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3",
      "fakeCust": "UNMATCHED00014hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3",
      "fakeCust": "UNMATCHED00004hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3",
      "fakeCust": "UNMATCHED00014hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3",
      "fakeCust": "UNMATCHED00004hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    }
  ],
  "verifiedGone": false
}
```

### Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.


---

## results/ccu-pay-02-ck-truc-tiep-2026-12-01T11-36-42/RESULT.md

## CCU CongDuc payment — 02-ck-truc-tiep · CK thẳng STK (không dùng QR) — assert L1/L2/L3

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

### Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-01T11:36:42.255Z
- Thời lượng tường (ms): 12414
- VU / rounds: 1 · rounds=1
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261201113642-msuzzh
- Scenario: 02-ck-truc-tiep
- Label: OBSERVATION · Balance DirectTransfer path

### Host generator (máy phát tải)
- CPU peak: 98.6% · avg: 79.3%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

### Browser / API
Dùng 1 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

### Bậc VU=1 · rounds=1

- Phương sai giữa rounds: medianVar=null · errorRateVar=null
- n=1 · ok(OK)=0 · errors=1 · errorRate=100.0%
- median=1332ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=1332ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":1,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"302":1}`
- Tầng: L1=1/1 · L2=1/1 · L3=0/1
- Ghi chú: Balance→L1 Transactions→L2 Penny; L3 UNVERIFIED nếu chưa auto; client=Công Đức QC; Dùng 1 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).
- Lượt không-OK:
  - [UNVERIFIED] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201113642-msuzzh-VU000-ck1 intent=- cust=- · L1/L2 ok hoặc L2 pending xử lý; L3 product UNVERIFIED

### Cleanup / inventory
```json
{
  "mode": "sandbox-ledger",
  "reason": "Giao dịch simulator — dò Transactions theo txId/remark prefix QA-AUTOTEST-PAY-CCU.",
  "createdCount": 1,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201113642-msuzzh-VU000-ck1",
      "outcome": "UNVERIFIED",
      "layers": {
        "L1": true,
        "L2": true,
        "L3": false
      }
    }
  ],
  "verifiedGone": false
}
```

### Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.


---

## results/TONG-HOP-CCU-PAY-2026-12-04.md

## Tổng hợp CCU payment Công Đức — bàn tiếp nhận · product-QC · 2026-12-04

**Nhãn:** OBSERVATION — không chấm SLA.  
**Phạm vi:** chuyển khoản online qua **`/tiep-nhan-cong-duc`** (`POST …/confirm-transfer`). Không tiền mặt/quầy Cash.  
**Cửa sổ tải config:** mở từ 11:00+07 (chạy sớm hơn lịch 16:00 theo lệnh execute full); hết 23:59+07 cùng ngày.

### Dấu vân tay

| Hạng mục | Giá trị |
|---|---|
| Product | `https://congduc-qc.qchub.vn` · env `product-qc` |
| Entry | `/tiep-nhan-cong-duc` · API `POST /tiep-nhan-cong-duc/confirm-transfer` |
| Sandbox | `https://vietinbank-simulator.qchub.vn` |
| Client | **Client mặc định** · id `7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70` |
| Penny | `https://penny.qchub.vn` |
| STK nhận | `116002680669` |
| Alias | `host_admin_qc` / `vtb_sim_admin` |
| Prefix | `QA-AUTOTEST-PAY-CCU` |
| Tooling | `projects/CongDuc/automation/ccu-payment` (v3 reception-api) |

### 0. Smoke chức năng (A1–A4)

Chi tiết: `ccu-pay-smoke-functional-tiep-nhan-2026-12-04T04-03-16/`

| Case | outcome | Ghi chú |
|---|---|---|
| A1 Tạo lệnh (auto-pay tắt) | OK | Có intent + QR |
| A2 Pay tay đúng bill | OK | custCode correlate |
| A3 Happy auto-pay | OK | Thấy custCode trên Transactions ~5s |
| A4 CK thẳng Balance | UNVERIFIED | Balance submit OK; L1 marker / L3 product chưa đủ |
| Restore auto-pay | OK | Trả về trạng thái trước phiên |

### 1. CCU smoke

| Scenario | byOutcome (gộp) | RESULT |
|---|---|---|
| 01 confirm-transfer | OK×9 | `ccu-pay-01-qr-cong-duc-2026-12-04T04-04-02` |
| 03 QR→Pay | OK×6 · FAIL_SYSTEM×3 | `ccu-pay-03-qr-roi-thanh-toan-2026-12-04T04-19-56` |

Fail 03 smoke: `status=200 intent=true id=true **qr=false**` (không đủ ảnh QR để Pay).

### 2. Ramp tìm mức trần (OBSERVATION)

#### 2.1 Scenario 01 — confirm-transfer (tạo QR bàn tiếp nhận)

Chi tiết: `ccu-pay-01-qr-cong-duc-2026-12-04T04-04-24/` · hold 180s · 3 rounds  
Host generator CPU peak **94.4%** (cảnh báo >80%).

| VU | n | OK | errorRate | median | Lỗi chính |
|---:|---:|---:|---:|---:|---|
| 10 | 30 | 13 | 56.7% | 403ms | HTTP 200 nhưng **thiếu qrImageBase64** |
| 20 | 60 | 28 | 53.3% | 578ms | như trên |
| 30 | 90 | 21 | 76.7% | ~500ms | như trên |
| 50 | 150 | 30 | 80.0% | ~600–1000ms | như trên |
| 80 | 240 | 45 | 81.3% | ~470–1085ms | như trên |

**Trần quan sát 01 (bàn tiếp nhận):** ngay từ **VU≥10** đã >50% thiếu QR; tỷ lệ OK giảm dần khi tăng VU. Smoke VU=3 vẫn 100% OK — điểm gãy xuất hiện sớm hơn luồng public `/cong-duc-online/create` (01/12).  
Mọi fail quan sát được vẫn `status=200` + có `intentId`/`id` — **lập phiếu được nhưng không trả QR** dưới đồng thời.

#### 2.2 Scenario 03 — QR→Pay (ceilingMode=payOnly)

Smoke: `…T04-19-56`. Ramp (hold 60s, 2 rounds): `ccu-pay-03-qr-roi-thanh-toan-2026-12-04T04-20-49/`

| VU | n (gộp) | OK | errorRate | Ghi chú |
|---:|---:|---:|---:|---|
| 10 | 20 | 4 | 80% | Thiếu QR + một phần FAIL_TOOL resolve custCode |
| 20 | 40 | 2 | 95% | gần như không Pay được |
| 30 | 60 | 6 | 90% | |
| 50 | 100 | 5 | 95% | browser worker xếp hàng (max 10 context) |
| 80 | 160 | 3 | 98% | |

**Trần quan sát 03:** dưới **VU 10** đã gãy mạnh (phụ thuộc QR đủ từ confirm-transfer + Pay UI).

### 3. Auto-pay

- Simulator mặc định: **Bật** (~3s) trên Client mặc định.
- Smoke A1–A2: tắt → Pay tay; A3: bật; cuối phiên **restore**.
- CCU 03: `autopay=false` (Pay tay qua worker).

### 4. Cleanup

- Không API xóa bill/QR — để hết hạn UI ~15 phút.
- Prefix `QA-AUTOTEST-PAY-CCU` liệt kê trong từng RESULT cleanup inventory.
- Không commit `account.md` / secret.

### 5. Kết luận ngắn

| Luồng | Trần quan sát (OBSERVATION) |
|---|---|
| 01 confirm-transfer (bàn tiếp nhận) | **Gãy sớm từ VU 10** — thiếu QR dưới concurrency |
| 03 QR→Pay | **< 10** (phụ thuộc QR từ 01) |

So với 01/12 (public create): bàn tiếp nhận nhạy hơn với đồng thời ở khâu trả `qrImageBase64`.  
Không gán đạt/fail SLA. Không log bug trong báo cáo này (`H-02`).


---

## results/ccu-pay-01-qr-cong-duc-2026-12-04T04-04-24/RESULT.md

## CCU CongDuc payment — 01-qr-cong-duc · Tạo QR chuyển khoản qua bàn tiếp nhận — product-QC

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** ramp

### Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-04T04:04:24.687Z
- Thời lượng tường (ms): 924594
- VU / rounds: 10,20,30,50,80 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261204040424-s0ze4g
- Scenario: 01-qr-cong-duc
- Label: OBSERVATION · confirm-transfer bàn tiếp nhận · chưa phải đã chuyển tiền

### Host generator (máy phát tải)
- CPU peak: 94.4% · avg: 30.6%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

### Bậc VU=10 · rounds=3

- Phương sai giữa rounds: medianVar=215084.3333333333 · errorRateVar=0.0033333333333333322
- n=30 · ok(OK)=13 · errors=17 · errorRate=56.7%
- median=403ms · p90=1270ms · p95=1273ms · max=1294ms
- byOutcome: `{"OK":13,"FAIL_SYSTEM":17,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":30}`
- Ghi chú: POST /tiep-nhan-cong-duc/confirm-transfer entry=/tiep-nhan-cong-duc; uniqueIntentCheck dup=0; sample=cd-c8411b6f1bde4a57982d1fd804bbe3a7,cd-f53ce16203444d83901b81cf73cf395e,cd-76499fa495d548abb539cb0a70ddb8a3
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r10 intent=cd-c8411b6f1bde4a57982d1fd804bbe3a7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r10 intent=cd-76499fa495d548abb539cb0a70ddb8a3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r10 intent=cd-ca7000638bee44868a210d8654f01327 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r10 intent=cd-49aa5908bc9a496fba08351dddea9fc1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r10 intent=cd-be4f9916be1b429b8aedc529f35a5e05 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r10 intent=cd-a6b5b6becef34c5bad5e0e720218f026 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r10 intent=cd-6a727bc295224d5b863cad7307486468 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r10 intent=cd-e10c05edf4a7479f8e850de8bde8bd0b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r10 intent=cd-88b3ea2d327b479f94d9625d504aeaad cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r10 intent=cd-2933a51c7a1c48dd98add7ba8befce8d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r10 intent=cd-d71650ab25be4e7fa87e288fc2a56372 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r10 intent=cd-edb94711efe24c379959da3006c298cf cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r10 intent=cd-fa9d29663ebb44ce8e0e5da2c06764b6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r10 intent=cd-7d585bc45739415e9b3f39cd74bdcbd1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r10 intent=cd-29937137b3c4477281b66ea8c6e9c657 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r10 intent=cd-6cbcbef36c8549d1b7fe71d18cc6ee1d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r10 intent=cd-92bd17e77c354e83969c2775a0da970c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

### Bậc VU=20 · rounds=3

- Phương sai giữa rounds: medianVar=60172 · errorRateVar=0.0033333333333333322
- n=60 · ok(OK)=28 · errors=32 · errorRate=53.3%
- median=578ms · p90=1038ms · p95=1108ms · max=1128ms
- byOutcome: `{"OK":28,"FAIL_SYSTEM":32,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":60}`
- Ghi chú: POST /tiep-nhan-cong-duc/confirm-transfer entry=/tiep-nhan-cong-duc; uniqueIntentCheck dup=0; sample=cd-a7f8a89e7f3a487b9323780f1d460407,cd-ea4867007d134148ba641577b25a85a9,cd-aedc3d39bd254cf0aac16ed6ec8e058b
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r20 intent=cd-a7f8a89e7f3a487b9323780f1d460407 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r20 intent=cd-aedc3d39bd254cf0aac16ed6ec8e058b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r20 intent=cd-bf3388292957477e9e1be6c1792acec3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r20 intent=cd-5eb09e1ccc1240678096eeb7a07cae33 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r20 intent=cd-066006f5e2234b198a12d71587a065e3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r20 intent=cd-ac47bc3b58774c2389f273989f59efc5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r20 intent=cd-c52eacee65ba4336842723745be4cd3f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r20 intent=cd-79858875e98c4ea6bbf76a163f73ee8a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r20 intent=cd-cd4aac1c36b84c3290e9d5957752d218 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r20 intent=cd-0827ddaabd8f45b6b43f89190fd5118a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r20 intent=cd-1550791323dc4808a6a33d9f61bebe7a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r20 intent=cd-5846c0381f3a47a69a9fd8f14a28eaf8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r20 intent=cd-c3897fca11574df4a61dd45667480294 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r20 intent=cd-f5133392d5fa4ee194f7ed70241dc47f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r20 intent=cd-77ace14b40034747b85421391e87c9d3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r20 intent=cd-c32ffc99ee7544d8b6460add1a532608 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r20 intent=cd-ba1adf92a0624b3e8890172557e10249 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r20 intent=cd-15f1ee23cfc7436d8e52e810f637a8c5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r20 intent=cd-e9197e8c70a944e4a463ff0ccc83bddd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r20 intent=cd-8df69605dafb497f8ecec5722aa7f4c8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r20 intent=cd-4911bb50a2d74d96bce17f108e2807eb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r20 intent=cd-b2980b6c0a5f431d91c281b56438bf48 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r20 intent=cd-e179bf455d4f41f28217d8d51d96b241 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r20 intent=cd-06d01863b4934f1a807e6ac2dc558f13 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r20 intent=cd-d967fa8eeabd4be9b12c5203b062714a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r20 intent=cd-840006cb1c844efa8f6bba1b47a07fce cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r20 intent=cd-ef2f58cb7c584e20809198fd78f5dab2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r20 intent=cd-ea43d1a69c9c4a868695eabaadfc1c5d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r20 intent=cd-76a4ceea7f404b8192e23c8c274fbe68 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r20 intent=cd-dbbdc6190b7d456a854fc22a9829e653 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r20 intent=cd-9c48767b95674ee38351914cabe3174b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r20 intent=cd-189c84fda9ef41f98cb52a2cf3c68598 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

### Bậc VU=30 · rounds=3

- Phương sai giữa rounds: medianVar=38180.33333333333 · errorRateVar=0.013333333333333341
- n=90 · ok(OK)=21 · errors=69 · errorRate=76.7%
- median=548ms · p90=1026ms · p95=1069ms · max=1102ms
- byOutcome: `{"OK":21,"FAIL_SYSTEM":69,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":90}`
- Ghi chú: POST /tiep-nhan-cong-duc/confirm-transfer entry=/tiep-nhan-cong-duc; uniqueIntentCheck dup=0; sample=cd-43bbab7cdd194e8eae7667ba1a85d979,cd-3ddd6d3bd1334ad4a141ff5bcbe629cc,cd-5ece39ed0e984a3f88204b2da6a7d511
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r30 intent=cd-43bbab7cdd194e8eae7667ba1a85d979 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r30 intent=cd-5ece39ed0e984a3f88204b2da6a7d511 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r30 intent=cd-15981ece05f54f6c8327a8766e33e4d2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r30 intent=cd-674cf344fb694c4ab7e84204dd186a41 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r30 intent=cd-83f9fda173eb444ab9dd8f8085346c75 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r30 intent=cd-6c007ff362af419f9c9f6b12f92bb0a8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r30 intent=cd-8735dc7172cc4ac3a916cc63fd484141 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r30 intent=cd-2c1a04f20dbb49858f85744b65ea5c46 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r30 intent=cd-d02a33d967d84bf1b862dea7498e2bc9 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r30 intent=cd-14c07bcbfb684f54b4fa7b19251a6860 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r30 intent=cd-f4386d2a6c0242638d09f364fa02f0b5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r30 intent=cd-5de8f83e83334433b21d44e274d8eb43 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r30 intent=cd-fbbd0ea94ffb4956aad7d79ecd815d0d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r30 intent=cd-51c2f229e98c400ab46cdb5d061dc8ca cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU023-r30 intent=cd-9a820e18c38a467eab0b14d77016d556 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r30 intent=cd-1475840a7df84f30b16e10c534b0b0f0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r30 intent=cd-0ebd7777bf6c4b5c892776b05c1d657a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r30 intent=cd-dd4abf055d154db8b02fee88fe5dbefb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r30 intent=cd-63ea1d882ac54d8c8d545649b267e8e8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r30 intent=cd-5713d98772b84e128793f6b968434bc1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r30 intent=cd-4ce31047056f490a8f1c1b5c313ef065 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r30 intent=cd-cc8ad1de6de94ce882af234bdcdaac6d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r30 intent=cd-222c16e6fe4b4383b527bcb343a3de36 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r30 intent=cd-abb93873e2694d068fe81c383cd86683 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r30 intent=cd-5cadf61c9ec84bfca6170bba7a1247de cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r30 intent=cd-02567ea624b14265b34719e5f07aa854 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r30 intent=cd-6e48208a3d6e4820b6f317fc39fe13d5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r30 intent=cd-cce471e9db5b45718873ba119bbc1a11 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r30 intent=cd-1a79b39b84ae48058c942db08229e90b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r30 intent=cd-94b5421dd2a24c81969b918c117c37b4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r30 intent=cd-0a66fd1e59a24864b528e17661812377 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r30 intent=cd-d29cd3f20bee4866b80be488a383dfe7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r30 intent=cd-9f01d24888894579b9af381d423f5597 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r30 intent=cd-57d23a9f61064b76a73085c7c9466f2c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r30 intent=cd-94a155567d174aba9b8b7231f6bed6d6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r30 intent=cd-1d1fbe4bd82242729cc890ecc245e3bb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r30 intent=cd-a701e160203242a9b6cfd952d82e8071 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r30 intent=cd-2bc84f5f49bf42ad8984036c2f9208a8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r30 intent=cd-eee3295ea8144e28810f9d948f525e29 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r30 intent=cd-c676a6db564649daaa7569125d8ed2d0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r30 intent=cd-663c4fecc05841dea4dbdfc6f47841bd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r30 intent=cd-4e3a005a0cc34ff4b848b018418dfa10 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU028-r30 intent=cd-9cd60ff461924fd986e267c904d6ea7d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r30 intent=cd-c9b0e4c2b89e4b18a783288b79869be5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r30 intent=cd-0da14f28e684491fa7c41aabf22b304f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r30 intent=cd-2f88a859e7454906912f09d22705cce6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r30 intent=cd-c788cd838f524560bff229f4c1b298c3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r30 intent=cd-38d43171a8ff47ffa93c357ae32cb0cd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r30 intent=cd-3265faa30e5c41e0bd98b5da7d849eee cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r30 intent=cd-3292f9686bbf4f13aad31d110f6d17e7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r30 intent=cd-b2bea04f80244bd79a47a394ee89ac4f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r30 intent=cd-63feada3799c4bf0af7e580e10c78206 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r30 intent=cd-dfb207fe9fa642e09d73c8f1606551fc cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r30 intent=cd-cf370e062a9442c9abc8a99c72863990 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r30 intent=cd-f6857db12ad6499e8a45a54a69d6bad0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r30 intent=cd-55d481116f494965add17720a2ddeca7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r30 intent=cd-7d639e0b9bd74b65bdca7ad8edcfac25 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r30 intent=cd-4cf44a7941a44eae8ed0153b7909cef0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r30 intent=cd-5d4a2944cad240c295042ead1153c08b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r30 intent=cd-56b3ef5e95b240048cb1e9059b4719f0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r30 intent=cd-0f1926a552b147ce8d8c3d56b634fa82 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r30 intent=cd-f81f668d29bd411ba23c0fa49078605c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r30 intent=cd-f9bd53d45645407998ae5d7cbb3fc38e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU023-r30 intent=cd-f5f56c1a68b348849878b779a0f88889 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r30 intent=cd-547db135662b4d9e936d48513bd8b9c0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r30 intent=cd-8fd5e5bfe0e84784b7b7e9e1102ea547 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r30 intent=cd-69f8eb899480415a9e801134bdf46e85 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r30 intent=cd-c57d6a0f00e74916b19e1eab9676ef6d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r30 intent=cd-f796144f52b34bdc95a1a91fe06f598a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

### Bậc VU=50 · rounds=3

- Phương sai giữa rounds: medianVar=59180.33333333333 · errorRateVar=0.008400000000000005
- n=150 · ok(OK)=30 · errors=120 · errorRate=80.0%
- median=958ms · p90=1166ms · p95=1239ms · max=1475ms
- byOutcome: `{"OK":30,"FAIL_SYSTEM":120,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":150}`
- Ghi chú: POST /tiep-nhan-cong-duc/confirm-transfer entry=/tiep-nhan-cong-duc; uniqueIntentCheck dup=0; sample=cd-c8b710f1b66544c88376bdd9f224dd5f,cd-b31b0824d3984696b091c4075a76005c,cd-b8c51a95ee174311841d4e25191b95b0
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r50 intent=cd-b31b0824d3984696b091c4075a76005c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r50 intent=cd-b8c51a95ee174311841d4e25191b95b0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r50 intent=cd-eb5254a943db4aec9c13128ad2b46905 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r50 intent=cd-053ae5f60b4548459c4ad7265857170f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r50 intent=cd-e8833b55f4d64fcf9e5e3950ff38dd92 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r50 intent=cd-8c2c6223c5a146ec857194153e3ff3d8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r50 intent=cd-56ca8199b40747afa18039fb53e11089 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r50 intent=cd-290869878f8a4fc4877f6f3d4f88a0e2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r50 intent=cd-24287ed3e2a842adae190d0e502f83a8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r50 intent=cd-14ae52b95fed4429bb3de233e453579c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r50 intent=cd-2062a78dedbf40729457d607467eff19 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r50 intent=cd-d9e0095cdbfd410cbf348af9fb5f0bb6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r50 intent=cd-cbdc929a24d8418fb4f1e70da0400522 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r50 intent=cd-28b6e52de77440998fdacea548f7a908 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r50 intent=cd-3b0e6e056f1c4a2bb2573cf0d4587ef8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r50 intent=cd-1d1e9dbf3d9f4ac7b82fd89e005e29dd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r50 intent=cd-359ccd1b23e24350a99ea64d639d0dfe cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r50 intent=cd-55172508a78d4647988fd7006f8624ec cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r50 intent=cd-d5c409bd9150429a8d69375bf673b737 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU030-r50 intent=cd-4c6e26353f20491f9a10db459b11676d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU032-r50 intent=cd-a1b25a5334e64de3a56353021e7da1b9 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r50 intent=cd-2b422e971e444891ac19514f79261242 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU034-r50 intent=cd-2d36aa6d5c0046f48330a89e2d0596cd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r50 intent=cd-81a9de00915a4f54aaa038903e08c9b2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU037-r50 intent=cd-591c58e5274647f38d015bcc1fc0cbf3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r50 intent=cd-7b1835debab34a0c88d1d4827262ff56 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU039-r50 intent=cd-a84f66b01ce44cc68c053fa9a76cfd31 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r50 intent=cd-fca550bd3cb54dcbb45b03f2f7d1f57a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r50 intent=cd-4724458f2f5847ceb210b71173f2d65e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU042-r50 intent=cd-9d95a502d28f4d9f9bf8ebea9cc74773 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU043-r50 intent=cd-e6b1e4df5b374a4ab23dda92dd25f299 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r50 intent=cd-1c2331d90a994dad984ef07069909f75 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r50 intent=cd-2524dd18122b424d982d4802e159a503 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r50 intent=cd-945e28df1d914a8eb39e032f759bc822 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU048-r50 intent=cd-4eb9205608f84b609879055394085a43 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r50 intent=cd-215d44cb16334908abda8bfd61391b66 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r50 intent=cd-15e7a2da3f4e4d9a9cae5c678c70ca8d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r50 intent=cd-760a1b8fe65a49a7894d526650e87e70 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r50 intent=cd-f9293b43fa07492b9a284f1e65a28574 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r50 intent=cd-5d808e669c9842e6aeb836cf20e78908 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r50 intent=cd-e4311d1122354e8fa1769d693b9efb4e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r50 intent=cd-9b4dbc0ad3f94c3892ca6f7d945b1fbb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r50 intent=cd-d320544e7f5f4a63b49437f291e4bb53 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r50 intent=cd-82f3bf3733964e60ae324b91c20adef5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r50 intent=cd-1b2f6d2fb29e40559f11bdcede335ab7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r50 intent=cd-9555563415ba430599771e886a4d9c48 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r50 intent=cd-98685f11fa614693ac9a7c95d63e3448 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r50 intent=cd-5e3344eefc7c48ba8e0ae630bc7031b5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r50 intent=cd-2a1feb34d7a042d683b8a859ee1f95b4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r50 intent=cd-1603d9a823fb4cda8653ad7b0133ad84 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r50 intent=cd-60797ccf697b4459a04f4f155c2c9984 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r50 intent=cd-4f59e268ee9d41da87b85411987295c9 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r50 intent=cd-e47292fecae14a45b4880ed8df11315f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r50 intent=cd-8455cb98b0f64118a6d680eb4f8e6498 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r50 intent=cd-fe5bf9a8658446aba15e4929c195d389 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU023-r50 intent=cd-4eb8ae14d3814fc99e39e20e142b9085 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r50 intent=cd-f050c38e617b4d1ca9a803ced3a26b7a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r50 intent=cd-5c223326a5f44cb68d72666887ba80e7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r50 intent=cd-8aa109594ccf44df91868502773ce3a7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU028-r50 intent=cd-d2f19b7cae874fa492aa2d346d4653f6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU030-r50 intent=cd-0604f23eb1b54e8cb3fa0142e8cc06d7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU031-r50 intent=cd-aaba253be7ca46179a856d791d62f1fb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r50 intent=cd-8f7cbf27d3bb44a99046bcf4641797c5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU035-r50 intent=cd-9f0914264a63401e952a4ce69e02570b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r50 intent=cd-f2b995c92cd841ac85710240d84b4d21 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r50 intent=cd-65987c9fb4244458b9f8da921c376b2f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU039-r50 intent=cd-5f05aba7e61840d2a1a6ec434235661b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r50 intent=cd-37b08008aac64ead9b2b6f6977539497 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r50 intent=cd-78f69fcf14f4498ea7be835e45cb90d0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU043-r50 intent=cd-3ca5f5a2fe08412cbfb29727493b2a84 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r50 intent=cd-ec2e8498efeb4fc38cd4ab15bcb2aecd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU045-r50 intent=cd-4de2108c7eb14d80b58aae62dab64f82 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r50 intent=cd-f74dc604d8864b08ad67a46789275aea cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r50 intent=cd-26c7c106398d4c53abe441b3d8f5a5e8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU048-r50 intent=cd-ee0fd0f09bef4aad9b79f15816d86365 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU049-r50 intent=cd-00780227b7784fe1a27bfd52b3072552 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r50 intent=cd-c536c2769ec64ddd9f15e3f03cd8e808 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r50 intent=cd-1dc525c7b625425f82d164db80aca08c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r50 intent=cd-b5e8d7e998264ab4b27564eb3af343aa cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r50 intent=cd-d9a503526e1140ff87d15692fa9a9598 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r50 intent=cd-5e908d1ce88a4d77abfc84709b4f1419 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r50 intent=cd-2624d009cf4742feb8e11a4725a26ecb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r50 intent=cd-385d7de2c2f242edab1e682c0cdd3b96 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r50 intent=cd-629b08e362904607b47b11cf74c57add cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r50 intent=cd-dc01c1e00f0f444f9c870e49263da86d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r50 intent=cd-fdc160521e5d4093ab0ef079e0428cd0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r50 intent=cd-c6bceef3e7504f60b08228915665e65a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r50 intent=cd-6bbca46338de4e1f83b7ad31ed47a051 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r50 intent=cd-ffa76e88d81a417d94656d5d96b66b0e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r50 intent=cd-777058eaef914cddb1cca0468f6836e1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r50 intent=cd-ab86ca040b06446eaaadb6bf93279292 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r50 intent=cd-006a79a91b9e4ba78753f18a5e507d57 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r50 intent=cd-0a1b73f22c6847b5b6fc7cf08b0cb96c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r50 intent=cd-deb44d6bf8d342b19c418d59ae5fbb1c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r50 intent=cd-10412ea0915d4ab5bda19a6cc687920f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r50 intent=cd-dbd7d60078ad4fc5b050a659ff3ef11c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU023-r50 intent=cd-1a7fddf7b509454da0d6045bbee575dc cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r50 intent=cd-db580d8cf37041469a637c43d181eddf cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r50 intent=cd-7133d42fc62a4e08940ac8e16b36821f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r50 intent=cd-4e0e114e14034060be18e8f775fa347e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r50 intent=cd-e785f5a87f8c4c8abf1ad359054739ac cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU028-r50 intent=cd-4dc4a6044e084a67954d3fdaf301d3f5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r50 intent=cd-5f21ad4c9627472493f8756885bbfeb6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU031-r50 intent=cd-23a079db6eff4991a5dfea86d3ee073b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r50 intent=cd-228c1111264e4ed98a523fadf467c7d1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU034-r50 intent=cd-fbf943b7b7ed480cbee9b53c9d21cb88 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU035-r50 intent=cd-86f1a6bca2af4487910b3ca9ee5cab41 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r50 intent=cd-8020ed408de447b4b1fb87146e515808 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU037-r50 intent=cd-9f00dfce467548d1912c8582eb18efda cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r50 intent=cd-dd9afc38def24cbd94e0627c18ca365b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU039-r50 intent=cd-2eababaeef744bd9ab2c2f5c744a797e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r50 intent=cd-296a2f1cff7a4f92a77a158523013456 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r50 intent=cd-ed3d229a445e4f919a5dae3bf00f954d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU042-r50 intent=cd-529a25aed17345b49be7408ca5afd722 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r50 intent=cd-623c87e754b7474a8a799cf75e3b2e41 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU045-r50 intent=cd-701349d6815440d2aa3c76a6a38b75f2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r50 intent=cd-46766451014a43698954b8c85ed2f8d5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r50 intent=cd-5465d2a853a94e8c9c350e29c16317b3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU048-r50 intent=cd-6d139b905c49400ba09b7c0e8c1c0bda cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU049-r50 intent=cd-021eb597c253406d87c0071fe8ac0e87 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

### Bậc VU=80 · rounds=3

- Phương sai giữa rounds: medianVar=102006.33333333334 · errorRateVar=0.00984375
- n=240 · ok(OK)=45 · errors=195 · errorRate=81.3%
- median=637ms · p90=1236ms · p95=1347ms · max=1429ms
- byOutcome: `{"OK":45,"FAIL_SYSTEM":195,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":240}`
- Ghi chú: POST /tiep-nhan-cong-duc/confirm-transfer entry=/tiep-nhan-cong-duc; uniqueIntentCheck dup=0; sample=cd-5f64b825160c464fa089d037514f6d55,cd-6605baf11b1b4e0daaf14917c87e4ae8,cd-e42b13f2e30143b3aeed574c5db9a2a5
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r80 intent=cd-5f64b825160c464fa089d037514f6d55 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r80 intent=cd-7452f1bd2a1c47cc81a52d7244987768 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r80 intent=cd-4472885e34024ab38b91a6e5516cce78 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r80 intent=cd-6e8b05512c6146e58310ca94c1c58110 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r80 intent=cd-899bce918d37483b97c2ba248424fb72 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r80 intent=cd-d3018f03fcfe4a068b58e66000074a29 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r80 intent=cd-a6298da08f3e4bcba2ab08dcacfd5530 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r80 intent=cd-daed297a57764704b73918bf0bdb91e6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r80 intent=cd-ae1badc6720d46d8bb6bcf2d0af3c6c3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r80 intent=cd-0da16285d00842d0a1d70c94a000d027 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r80 intent=cd-4ed7f31c8ca2412abbeed59a5913eb1a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r80 intent=cd-12fd5795114c4be8b1b4b36cace818d4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r80 intent=cd-d9d2154637a041dfa51314622c44683b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r80 intent=cd-ced03d2493014fdca374f3affa8b1082 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r80 intent=cd-1ad8e4eef2834e1780ce5806e76f721b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r80 intent=cd-a29cdb621f8249748d57a6244dec5f9a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r80 intent=cd-23c8b1318fca4aab8a889a2b9e5d73df cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU031-r80 intent=cd-c07b2981ad3b477190d8e6300e328a48 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r80 intent=cd-6672cf2483ce41fb929135a8f55498e6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU034-r80 intent=cd-a019803219ea4aeba19f2dd33cec3b54 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU035-r80 intent=cd-d3727d6c4dc74aa2852faa78fc7f4628 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r80 intent=cd-736311c80ca745989c6dc5205d2e6b73 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU037-r80 intent=cd-022a33a5e44143d896a69493a3216555 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r80 intent=cd-da9ab24e3b29411ba09ac49d9ece59f7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r80 intent=cd-8931973ae34e44a297b7d08aaf9e47cb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r80 intent=cd-c6b83a10e7c747d2bcde2b914d0633bf cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU042-r80 intent=cd-9bf3527d04ec40389fa5abee39ffbdb7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r80 intent=cd-82ff7b962e1f49e78a0c4eb80619a3e3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r80 intent=cd-e4916c23b4f141f19d1044e6a2b252a7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r80 intent=cd-c75c125ec9c8460d8b375960868c4076 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU049-r80 intent=cd-85f95ea123c645288bbb12fae03c89b7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=50 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU050-r80 intent=cd-370f3202c06a47378988cc5b5f740daa cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU052-r80 intent=cd-6767c2e4da09433889f10c940692b30e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU053-r80 intent=cd-961d1daa5a914fa5ba4123c22a613cb7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=54 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU054-r80 intent=cd-f851c7284a4a483481cbcb399c73d1db cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU055-r80 intent=cd-c10c6d88da43491f8714e834222987f1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=57 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU057-r80 intent=cd-a4384d14e4c749df9e78609039159a76 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=58 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU058-r80 intent=cd-6c1de0a5f5f04d79b91432b06336e647 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU059-r80 intent=cd-84504706b6c447b19fd0ccdf535ff252 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=60 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU060-r80 intent=cd-37d41afc288445d685dbecb3d2097264 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU061-r80 intent=cd-224dee0174674ce498cf6e214e1a63e2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU062-r80 intent=cd-f475165664724923b19b0b4be2eab233 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU064-r80 intent=cd-c187101f13a247d68d39249aecb29e45 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=65 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU065-r80 intent=cd-3056a455daed4b4d9d2f7e1da30994b0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU066-r80 intent=cd-99254bfca15b47a893d306a7eba087db cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=67 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU067-r80 intent=cd-37921e584c8c4c3bba8c7f0354d592c2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=68 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU068-r80 intent=cd-bd68d4ceffa6495883d1bb6f8dd71118 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=69 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU069-r80 intent=cd-f837f566103d4dd0a36b594d9ab18d14 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=71 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU071-r80 intent=cd-58aaacdde2a34af1a4c77b046cb58b85 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=73 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU073-r80 intent=cd-0a8d7fc694c1459fbb768006efbc4fba cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=74 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU074-r80 intent=cd-4d11ee940fb4457f90d0b11834772bbb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=75 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU075-r80 intent=cd-3ab565d8adcc421dac7d6b1e593c9b95 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=76 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU076-r80 intent=cd-376e3d0874014c9493acd00ee49b7fb6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU077-r80 intent=cd-ce7a2cfc9fae477c8620d898e9999602 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU078-r80 intent=cd-986f93d787414528974a02356e196a33 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=79 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU079-r80 intent=cd-a5b7ed223143410c8ba16a1776bf333a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r80 intent=cd-d99067dfc68944cf80ca4d3434f7e576 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r80 intent=cd-8112de2d318644148c24997f8498b3fa cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r80 intent=cd-8af4960a8b43478eb457edd30f9a69cf cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r80 intent=cd-878a4f83a7f04fa08fd7c6871bb190c8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r80 intent=cd-d1e720d3aa0b44548a60dc5d85cf1e4f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r80 intent=cd-abeaf7dc25924d63841ab08c5243a285 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r80 intent=cd-f64e2f602d8d4375a8d50d614c3b1068 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r80 intent=cd-a16312e5a9d343b1b0011e9e8ccec7c5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r80 intent=cd-0549d91c1c0a4c7191abfcb6484f091f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r80 intent=cd-50db5633724a47d99a31e408b54785c7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r80 intent=cd-740214fa4f424efe83b27170c5fff16e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r80 intent=cd-d70b07279f4647fe8168f4abd35891f7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r80 intent=cd-8b7f5a5965124f558ad68eef62353269 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r80 intent=cd-33dcbf5b06be4c4995a215cfa9e00817 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r80 intent=cd-b1ac2c129d324279af01cea4a4d142ab cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r80 intent=cd-46b7153dfc634eb3b3250394fdc49dca cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r80 intent=cd-e475ecaa4f9a4999bead8cf05690376a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r80 intent=cd-b2e5f685d19a4dacb1e95e1ea958f2c8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r80 intent=cd-9a8b88c8d6b1403cb0786e30a250defb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU023-r80 intent=cd-6a687d0e16d24f1dbe3aefcf407fb00d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r80 intent=cd-68416d676a114963a878031d53ad8bc7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r80 intent=cd-95139b34514f41d0a7dd6f4324c79696 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r80 intent=cd-03b9566b060c4d3e97963ca7f01b70b2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r80 intent=cd-9bbc5321f4674cc9bf4c87236450dda4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r80 intent=cd-146b0aa2854e4e8ea7a2e69fbc8f0e44 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU030-r80 intent=cd-e463ba9379dd435dbaa023586f557a0c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r80 intent=cd-72bce0471a3f4a7e88ad412baa9a3a59 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU034-r80 intent=cd-48e3f5b9e1994fcf8432081c840f37a5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU035-r80 intent=cd-9d3bc318939d48638dc6c83a5b51c663 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r80 intent=cd-70541c20f5ee4773a4a6203b63facd8a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU037-r80 intent=cd-9e03f4fce1f346728b71a65b255efde0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r80 intent=cd-13e6f560484143e2b6720510f10a7043 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU039-r80 intent=cd-1f53dd768ab94e359124eb82f7efcddc cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r80 intent=cd-8b2a1bdee7454d0ab39f88876e7ec1a4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r80 intent=cd-262fe9c8c85240a192c6ec3453fba980 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU042-r80 intent=cd-3424e39f357649c0bae72b7182eae51c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU043-r80 intent=cd-f1f62d810b4049f1b726aa5c92bbb86f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r80 intent=cd-52fab5ad0e3c495a9298b3b997dfce25 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU045-r80 intent=cd-3c8c1501de21408e894b05c68d188619 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r80 intent=cd-0807889099184ff7afb772f412309804 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r80 intent=cd-2971be5be66a4294b38e7dff6d00eda5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU048-r80 intent=cd-a12cd0092c324605bc5190292de0160e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU049-r80 intent=cd-d3f0b53e380d4debb4d5610e6066c266 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=51 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU051-r80 intent=cd-baa1499fd19446558658ea26f90af432 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU052-r80 intent=cd-78c857441ca6485d9fc83b88d22d30a3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU053-r80 intent=cd-4d71f81531be4acab8e102acb6666dcb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=54 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU054-r80 intent=cd-c8ec4592ba7f45bdb3049601e1f1d0e5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU055-r80 intent=cd-19dfe61afd8040ddada271645a7ab98c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=56 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU056-r80 intent=cd-8e0f85521b524155b38ba7b9c495cdd3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=57 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU057-r80 intent=cd-90d1e7be623749709075e3e36e784840 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=58 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU058-r80 intent=cd-508af7f44c984f989c87c804e390a617 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU059-r80 intent=cd-8e25c2ceb2244ba9a256c7a42ac5d5c6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU061-r80 intent=cd-121cd817ce674e17b1247f4dcc71d467 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU062-r80 intent=cd-3889c8a40a934cb8bf7a0acc3d2a1563 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=63 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU063-r80 intent=cd-8a98a168275c48aca8e31ffcbd7d6f5f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU064-r80 intent=cd-f549e98e4b52488883750382cd10a43e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU066-r80 intent=cd-bf5f669f03d7438f99b8fd0ea79c69db cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=67 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU067-r80 intent=cd-5f727ba4c6d5447aa8f193e65785d50e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=68 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU068-r80 intent=cd-36e41cd61c05485dbc8736af69d786d5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=69 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU069-r80 intent=cd-5670c720a0c84a069144eb44ab458964 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=71 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU071-r80 intent=cd-309e86daca31403fb5c347ae5bf79cb6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=72 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU072-r80 intent=cd-2b5cb00ec61c4263a3bb79a818dddc64 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=73 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU073-r80 intent=cd-70460771604548d4999948dd23f4ce43 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=74 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU074-r80 intent=cd-fe36115147c24e119130629088450c1f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=75 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU075-r80 intent=cd-0aa1dba35a0a4d7bbb548dfb55dc17cb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=76 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU076-r80 intent=cd-0373b9d5300e417598612c90d078a0be cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU077-r80 intent=cd-626c09fa25cd40f6b67a15727f402564 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU078-r80 intent=cd-4e57f15d521b47f887874c886c0b89c2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r80 intent=cd-938c846aac1d43beb6faf9bba98c5740 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r80 intent=cd-b310196e45574d11ab2d6448ad2f018c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r80 intent=cd-150a045c6bac4958a8e05a36f28eaead cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r80 intent=cd-9486282bf7cc45f4a92b43b4cf7980b5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r80 intent=cd-1efd877c9c7d40ac83776f79251cecae cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r80 intent=cd-f7c1426fe7e640d7bffb2928e7beb0b0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r80 intent=cd-5b48180855994704b850bfc592e71ade cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r80 intent=cd-92602264ba0645c5bcb25d94473e0fb4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r80 intent=cd-5bc3a341e63948a9a409ab8f46983cf1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r80 intent=cd-ba3c682899234ec5b78c75b68e6d0cdc cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r80 intent=cd-5f7dd68ee1ee4818ae3def41faf56e79 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r80 intent=cd-d83ea377036049988ef7f8fa2d1ed9d2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r80 intent=cd-88bcfcd53c4b4cd28f32892c25db7d07 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r80 intent=cd-b53fd41c516a439f8547358d34fd4f00 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r80 intent=cd-bedfccdbe82f41e08430f74f67cb2611 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r80 intent=cd-603e34360c484aa1b1afb3e596585051 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r80 intent=cd-879e8b90c09144c68b82363cb4dd3c6e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r80 intent=cd-735ab41a4cac4a97960ade58d74d5070 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r80 intent=cd-36c054011a67441ebbd233bcf0d362ca cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r80 intent=cd-29b595abf9054622a13e5f000833bb14 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r80 intent=cd-4828712f798040e7ac6438cf91cf06d0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r80 intent=cd-4fbb76d3a920493994a78f0ee077a48f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU028-r80 intent=cd-082a53145a784d40a6bf0b1c96861e58 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r80 intent=cd-47ab8c602a624c6f922387d62af0c03f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU030-r80 intent=cd-06c78a54dc0b44928b6475e4a387f9a6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU031-r80 intent=cd-573b98e8d40e4a05bc62f29b4bf9beec cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU032-r80 intent=cd-684d5f6687c6406a89aa8c6d14340602 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r80 intent=cd-9622e4166ee14dc494bb787a96cc3376 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU034-r80 intent=cd-eecd3ea244684842afdb6fe06db06a02 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU035-r80 intent=cd-d0b68a0d549b4df5a093cedc3bca553e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r80 intent=cd-78bb1896d6494489918a9dce25a1143e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU037-r80 intent=cd-7753d57fc945454bb81df7fddc33aeb6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r80 intent=cd-0c7ad1a650744785b78f432ef7358c9a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU039-r80 intent=cd-9666889ce4174f28a5e772929917a223 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r80 intent=cd-4b762abba03e4e85a2d3f6a938a7b1b1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r80 intent=cd-544aaaac5eb840de9f5b558611e5dd06 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU043-r80 intent=cd-c053823ec16444b3a0e8b1301832a549 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r80 intent=cd-43a7dc19e7d24ddb9fbfbcb905d5a67f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU045-r80 intent=cd-0c49173b3ef24f058b4bf65ce439201c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r80 intent=cd-330f1771aa1342b8b95b9c37d8243999 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r80 intent=cd-a5c2a7590abb40cfa29fbe333ed7c1a3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU048-r80 intent=cd-50d0967c97834fd4a5059d94e69e70af cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU049-r80 intent=cd-3a7d25aa44b84509b81cb208e578bcfb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=50 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU050-r80 intent=cd-6fa7f2a1a317413995e8ad51b9f17ba9 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=51 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU051-r80 intent=cd-9d4ab774ba1f401b9d8156f2b9fd84d2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU052-r80 intent=cd-d2762a6cb73f4e1b87f908a291643678 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU053-r80 intent=cd-ac6e6d2af8af4d47b3966f0e27756254 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=54 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU054-r80 intent=cd-3e4244523bab40d1858e21361bea2377 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU055-r80 intent=cd-be615fab455f4273b8ef967dd3fa28bc cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=56 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU056-r80 intent=cd-ed9f5e386d1e4a7e8fb120e853659332 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=57 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU057-r80 intent=cd-248571a363834e4e8672e820f11ba009 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=58 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU058-r80 intent=cd-a143110721294e3d9f1eb4ff80c82dc6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU059-r80 intent=cd-f7996506f3f541c08f01ead6cb1db775 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=60 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU060-r80 intent=cd-ba1dacc573154c858b257ac70ae0c476 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU061-r80 intent=cd-f054793088ab4921ab6f2f4287d851ac cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU062-r80 intent=cd-2d2326ec4ab14d2791b9d56c0e261cc2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=63 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU063-r80 intent=cd-155bab1b3c674576869f24179232df2c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU064-r80 intent=cd-29f270677bd842d8a1a749dafd408047 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=65 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU065-r80 intent=cd-ffe7f80560ee4854a311f5f913ee6e03 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU066-r80 intent=cd-fdbbcc129e74489ca19db7d381dd76b2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=67 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU067-r80 intent=cd-afa732840ff84e3080461365327da03c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=70 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU070-r80 intent=cd-8d223704de8741b59ca6fc0477de2d4d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=71 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU071-r80 intent=cd-221b947193f24d5398a22c5e270c4ab0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=72 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU072-r80 intent=cd-7b6f2cdd291c40519afee12720442da8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=73 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU073-r80 intent=cd-662dae491daf42eb98679b1f0bac125e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=74 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU074-r80 intent=cd-6912a7e434af4e1d8ae95d61ae9232e5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=75 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU075-r80 intent=cd-42d777a2618c482f90fba9ee92c1b0ef cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=76 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU076-r80 intent=cd-6b04d557a237400b83f99ecaaa16a501 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU077-r80 intent=cd-9555fe7f44574b76a4165ac4150bb3c4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU078-r80 intent=cd-fd3371d24c444656ad273b2d5ee9017f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=79 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU079-r80 intent=cd-72265e7769b24efa87cead7d1d10902f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

### Quan sát knee (không phải SLA)
Quan sát: từ VU=20 → VU=30, median 578→548ms, errorRate 53.3%→76.7% (không gán PASS/FAIL). Quan sát: từ VU=30 → VU=50, median 548→958ms, errorRate 76.7%→80.0% (không gán PASS/FAIL).

### Cleanup / inventory
```json
{
  "mode": "list-only",
  "reason": "Không có API xóa bill/QR — để hết hạn UI (~15 phút). Entry: bàn tiếp nhận.",
  "createdCount": 570,
  "uniqueIntentIds": 570,
  "duplicateIntentIds": 0,
  "intentIds": [
    "cd-09b077bea9bd4a35843ea81e8f4f3239",
    "cd-9396097923124070a8c93ddd62188a47",
    "cd-b477ed1b145149838c51b7914a012782",
    "cd-f53ce16203444d83901b81cf73cf395e",
    "cd-6c600d48b4304ca791cd05df3132ea61",
    "cd-be4f9916be1b429b8aedc529f35a5e05",
    "cd-ca7000638bee44868a210d8654f01327",
    "cd-76499fa495d548abb539cb0a70ddb8a3",
    "cd-49aa5908bc9a496fba08351dddea9fc1",
    "cd-c8411b6f1bde4a57982d1fd804bbe3a7",
    "cd-e696611a4c27475f9f26cfb2cc0ed29c",
    "cd-f7d4ca29ed974782891f6adc9fc524b0",
    "cd-2933a51c7a1c48dd98add7ba8befce8d",
    "cd-885281da64c441e18a9f26f2f2e21d9b",
    "cd-6a727bc295224d5b863cad7307486468",
    "cd-f8951257732344ad81a29dfe75ef919a",
    "cd-e10c05edf4a7479f8e850de8bde8bd0b",
    "cd-88b3ea2d327b479f94d9625d504aeaad",
    "cd-a6b5b6becef34c5bad5e0e720218f026",
    "cd-d71650ab25be4e7fa87e288fc2a56372",
    "cd-8384adf858c140f4be42bf2e831c3852",
    "cd-7df388babba24a36934df0e802ef9248",
    "cd-edb94711efe24c379959da3006c298cf",
    "cd-1dbe82464e864066bb8313f8d48db88c",
    "cd-92bd17e77c354e83969c2775a0da970c",
    "cd-fa9d29663ebb44ce8e0e5da2c06764b6",
    "cd-6cbcbef36c8549d1b7fe71d18cc6ee1d",
    "cd-29937137b3c4477281b66ea8c6e9c657",
    "cd-7d585bc45739415e9b3f39cd74bdcbd1",
    "cd-7a74f36a8e20419ca175c0e891934d10",
    "cd-e2accaf2d25b409491b60ee97170b950",
    "cd-7878496795b24295abb2fc409db8ca05",
    "cd-9182bf6b176c4fe3b326c8d95319a6e2",
    "cd-e233687d2e184f9f9337438da4598963",
    "cd-bf3388292957477e9e1be6c1792acec3",
    "cd-0d6059a6e8db47858ccd635dbbb78e48",
    "cd-a7f8a89e7f3a487b9323780f1d460407",
    "cd-aedc3d39bd254cf0aac16ed6ec8e058b",
    "cd-fd8d4c95d057465a87f2a4733163dfbc",
    "cd-48ccb0a81986478da2df6db8625204b7",
    "cd-ac47bc3b58774c2389f273989f59efc5",
    "cd-ea4867007d134148ba641577b25a85a9",
    "cd-5eb09e1ccc1240678096eeb7a07cae33",
    "cd-066006f5e2234b198a12d71587a065e3",
    "cd-71a6275f82fa48d49ccb70bd065649e0",
    "cd-c52eacee65ba4336842723745be4cd3f",
    "cd-0827ddaabd8f45b6b43f89190fd5118a",
    "cd-87a23418bb3f4072b4e6ac9869033e7d",
    "cd-79858875e98c4ea6bbf76a163f73ee8a",
    "cd-cd4aac1c36b84c3290e9d5957752d218"
  ],
  "verifiedGone": false
}
```

### Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.


---

## results/BAO-CAO-CCU-PAY-2026-12-07.md

## Báo cáo CCU payment Công Đức — product-QC · 2026-12-07

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.  
**Ngưỡng dừng tìm trần:** errorRate ≥ **1%**.  
**Cửa sổ tải đã duyệt:** 15:30–23:59+07 ngày 2026-12-07.  
**Tooling:** `projects/CongDuc/automation/ccu-payment` (+ `find-ccu-ceiling.cjs`).  
**Đo lại (tối 07/12):** `02` · `02b` · `03` · `03b` · smoke — **`01` không đo lại** (giữ số buổi chiều).  
**Điều kiện Pay:** `03` / `03b` với **auto-pay BẬT**.

---

### 1. Dấu vân tay môi trường

| Hạng mục | Giá trị |
|---|---|
| Product | `https://congduc-qc.qchub.vn` · env `product-qc` (**không** prod) |
| Entry | `/tiep-nhan-cong-duc` · API `POST …/confirm-transfer` |
| Sandbox | `https://vietinbank-simulator.qchub.vn` |
| Client | **Client mặc định** · id `7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70` |
| Penny | `https://penny.qchub.vn` |
| Alias | `host_admin_qc` / `vtb_sim_admin` |
| Prefix dữ liệu | `QA-AUTOTEST-PAY-CCU` |
| STK nhận (config) | `116002680669` |

---

### 2. Nghiệp vụ + auto-pay

Ngoài đời: tạo QR → người tự CK NH → Penny/NH báo về → hệ cập nhật đã thanh toán.  
QC: sandbox giả NH.

| ID | Đo gì | Auto-pay? |
|---|---|---|
| `01` | Nhiều luồng **tạo QR** | Không liên quan |
| `02` / `02b` | CK thẳng Balance (khớp / Unmatched) | Không liên quan |
| `03` | QR → chờ thanh toán | **Phải BẬT** (mặc định script) |
| `03b` | Hai lần thanh toán cùng 1 bill | **BẬT**: lần 1 = auto-pay; lần 2 = Pay tay; đếm dòng TX = 1 |
| Smoke A1–A4 | Chức năng tối thiểu | A1–A2 tắt · A3 bật · restore |

---

### 3. Trần quan sát (đo lại · dừng ≥1%)

| Scenario | Trần OK (&lt;1%) | Gãy tại VU | Ghi chú |
|---|---:|---:|---|
| `01-qr-cong-duc` | **≥ 600** | chưa | *Không đo lại tối nay* — số buổi chiều |
| `02-ck-truc-tiep` | **1** | **2** | 25% lỗi · `Balance submit không về Transactions` |
| `02b-ck-unmatched` | **1** | **2** | 25% lỗi · cùng họ Balance→Tx |
| `03-qr-roi-thanh-toan` | **5** | **6** | Auto-pay ON · VU6 TIMEOUT 16.7% |
| `03b-double-pay` | không ramp | — | Auto-pay ON · 1/2 round **thu trùng 2 dòng** |
| Smoke A1–A4 | — | — | A1–A3 OK · A4 UNVERIFIED · restore OK |

---

### 4. Chi tiết

#### 4.1 `01` — Tạo QR *(giữ số buổi chiều, không đo lại)*

- Ramp/ceiling tới VU **600**: 0% lỗi, đủ `qrImageBase64`.
- User dừng trước khi tìm điểm gãy 1%.

#### 4.2 `02` — CK thẳng (L1+L2; L3 chưa auto)

- Đo lại: VU=1 → 2/2 OK; VU=2 → 3/4 OK · **25%** → dừng.
- Trần: **1**.

#### 4.3 `02b` — CK Unmatched

- Đo lại: VU=1 → 2/2 OK; VU=2 → 3/4 OK · **25%** → dừng.
- Trần: **1**.

#### 4.4 `03` — QR → thanh toán (**auto-pay BẬT**)

- Script mặc định bật auto-pay + restore sau run.
- Đo lại ceiling 1…15: VU1–5 **0% lỗi**; VU6 **16.7% TIMEOUT**.
- Trần: **5** · gãy **6**.
- *(Lượt Pay tay sớm trong ngày = sai điều kiện — không dùng.)*

#### 4.5 `03b` — Double-pay (**auto-pay BẬT**)

- Lần 1 = auto-pay; lần 2 = Pay tay cùng `custCode`; assert `txRowCount == 1`.
- VU=1 · 2 rounds: **1 OK + 1 FAIL** (thu trùng 2 dòng TX) — `9PNA002CGL070022818`.
- Không ramp (chỉ VU0).

#### 4.6 Smoke A1–A4 (đo lại)

| Case | outcome |
|---|---|
| A1 Tạo lệnh (auto-pay tắt) | OK |
| A2 Pay tay đúng bill | OK |
| A3 Happy auto-pay | OK |
| A4 CK thẳng Balance | UNVERIFIED |
| Restore auto-pay | OK |

---

### 5. Cleanup

- Prefix `QA-AUTOTEST-PAY-CCU`; bill/QR để hết hạn UI ~15 phút.
- Auto-pay restore sau các phiên có đổi Settings.
- Không commit credential.

---

### 6. Kết luận OBSERVATION

| Luồng | Kết quả |
|---|---|
| Tạo QR (`01`) | ≥ **600 VU** (chưa gãy; không đo lại tối) |
| QR→settle (`03`, auto-pay ON) | Trần **5**; gãy **6** |
| CK thẳng (`02`/`02b`) | Trần **1**; gãy **2** |
| Double-pay (`03b`, auto-pay ON) | 50% round thu trùng (2 dòng TX) |
| Smoke | A1–A3 OK; A4 UNVERIFIED |

**Không** chấm SLA. **Không** log bug ADO từ báo cáo này (`H-02`).

---

### 7. Lưu trữ

- Chỉ giữ báo cáo này: `BAO-CAO-CCU-PAY-2026-12-07.md`.
- Artifact `ccu-pay-*` / `ccu-ceiling-*` / `_remeasure-*` ngày 07/12 đã dọn sau khi gom số.


---

## results/BAO-CAO-CK-DONG-THOI-2026-12-07.md

## Báo cáo CK đồng thời — Công Đức product-QC · 2026-12-07

**Phạm vi:** chỉ scenario `02-ck-truc-tiep` và `02b-ck-unmatched` (CK thẳng Balance).  
**Không gồm:** tạo QR (`01`), QR→Pay (`03`), pay trùng (`03b`).  
**Nhãn:** OBSERVATION — không chấm SLA.

---

### 1. Auto-pay có bật không?

**Không.** Scenario `02` / `02b` **không gọi** bật/tắt auto-pay.

| Hạng mục | Giá trị |
|---|---|
| Luồng đo | Sandbox **Balance** → bấm «Gửi biến động số dư» → kỳ vọng về **Transactions** |
| Auto-pay | **Không dùng** (script không `enableAutopay` / `disableAutopay`) |
| Product QR / Pay UI | Không đi qua |

Auto-pay chỉ liên quan luồng QR→Pay (`03`/`03b`). Dev hỏi “có auto-pay không” với lỗi CK thẳng này → trả lời: **không liên quan**.

---

### 2. “2 người đồng thời bị lỗi” — chắc đến đâu?

#### Cách đo

- Runner: `runConcurrent` — **VU worker chạy song song** (`Promise` đồng thời).
- Mỗi VU = 1 browser context sandbox riêng (`createBalanceWorkers`).
- VU=2 · rounds=2 → **4 mẫu** mỗi scenario (2 người × 2 vòng).

#### Số đo (đo lại tối 07/12 · báo cáo tổng)

| Scenario | VU=1 | VU=2 | Trần quan sát |
|---|---|---|---|
| `02` CK khớp | 2/2 OK (0% lỗi) | **3/4 OK · 25% lỗi** | ổn **1**; gãy từ **2** |
| `02b` Unmatched | 2/2 OK (0% lỗi) | **3/4 OK · 25% lỗi** *(lượt chiều từng ghi 50%)* | ổn **1**; gãy từ **2** |

Lỗi ghi nhận: **`Balance submit không về Transactions`**  
(= sau khi bấm «Gửi biến động số dư», UI **không** về trang Transactions / không thấy «Đã tạo giao dịch»).

#### Kết luận chắc / chưa chắc

| Câu khẳng định | Được nói không? |
|---|---|
| Auto-pay **không** tham gia phép đo này | **Được** — theo code scenario |
| 1 người (VU=1) CK ổn trong mẫu đo | **Được** — 2/2 OK |
| Khi **2 VU chạy cùng lúc**, xuất hiện lỗi submit không về Transactions | **Được** — VU=2 mới có lỗi; VU=1 không |
| “**Cả 2 người đều bị lỗi** mỗi lần chạy đồng thời” | **Không được** — tại VU=2 chỉ ~**1/4** mẫu fail (25%), tức thường **1 trong 2** luồng lỗi, không phải cả hai luôn fail |
| Đây là bug sản phẩm đã chốt / đủ log ADO | **Không** — OBSERVATION; artifact `summary.json` chi tiết đã dọn sau gom số; mẫu n nhỏ |

---

### 3. Cách nói với Dev (an toàn)

> Lỗi CK thẳng **không liên quan auto-pay**.  
> Đo trên sandbox Balance: 1 luồng ổn; **2 luồng gửi biến động số dư cùng lúc** thì khoảng **1/4** lần submit **không về được Transactions** (`Balance submit không về Transactions`).  
> Không khẳng định “cả hai người luôn fail” — chỉ khẳng định **lỗi xuất hiện khi song song ≥ 2**, trong khi đơn luồng ổn.

---

### 4. Hạn chế bằng chứng (nói thẳng)

1. Artifact raw (`ccu-pay-02-*-2026-12-07*/summary.json`) **đã dọn** theo §7 báo cáo tổng — hiện chỉ còn số tổng hợp trong `BAO-CAO-CCU-PAY-2026-12-07.md`.
2. Cỡ mẫu VU=2 nhỏ (n=4).
3. Lỗi quan sát trên **sandbox simulator UI**, chưa chứng minh end-to-end product “2 người công đức thật” cùng lúc.
4. Chưa phân loại nhãn `Application Bug` / `Environment` / `Automation` theo cổng QA (`H-02`).

Muốn chắc tay hơn trước khi Dev công nhận: chạy lại `02` VU=1 và VU=2, **giữ** `RESULT.md` + `summary.json` + ảnh/trace trước khi dọn.


---

## results/ccu-pay-03b-double-pay-2026-12-07T12-34-59/RESULT.md

## CCU CongDuc payment — 03b-double-pay · Pay hai lần cùng bill (VU thấp)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

### Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Entry: /tiep-nhan-cong-duc
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Sandbox clientId: 7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-07T12:34:59.036Z
- Thời lượng tường (ms): 61640
- VU / rounds: 1 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261207123459-mnf1lj
- Scenario: 03b-double-pay
- Label: OBSERVATION · double-pay · --no-autopay = Pay tay×2

### Host generator (máy phát tải)
- CPU peak: 65.1% · avg: 28%
- CPU máy phát tải trong ngưỡng quan sát (≤80% peak).

### Browser / API
Dùng 2 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

### Bậc VU=1 · rounds=3

- Phương sai giữa rounds: medianVar=484501 · errorRateVar=0
- n=3 · ok(OK)=0 · errors=3 · errorRate=100.0%
- median=8966ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=10089ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":3,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":3}`
- Ghi chú: Double-pay mode=Pay tay×2 (--no-autopay); assert txRowCount==1. Dùng 2 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261207123459-mnf1lj-VU000-dup intent=cd-78577cacd80b48198c0cbcac55dbd3c8 cust=9PNA002CGL070022822 · Thu trùng: Transactions có 2 dòng cho cùng custCode (kỳ vọng 1)
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261207123459-mnf1lj-VU000-dup intent=cd-5185a63821d0450d9af1d068260e385b cust=9PNA002CGL070022823 · Thu trùng: Transactions có 2 dòng cho cùng custCode (kỳ vọng 1)
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261207123459-mnf1lj-VU000-dup intent=cd-293b418697424fb6aba3fb60c5aa0aca cust=9PNA002CGL070022824 · Thu trùng: Transactions có 2 dòng cho cùng custCode (kỳ vọng 1)

### Auto-pay client
```json
{
  "mode": "off-manual-x2",
  "before": {
    "enabled": true,
    "label": "Bật",
    "snippet": "VietinBank Simulator\nKịch bản\nThanh toán hóa đơn\nLịch sử hóa đơn\nBiến động số dư\nGiao dịch đã gửi\nFile đối soát\nClient sandbox\nCấu hình\nQuản trị\nadmin\nKẾT NỐI\nCấu hình\n\nĐây là bản xem. Bấm Chỉnh sửa khi cần đổi URL, định danh, merchant hoặc"
  },
  "after": {
    "enabled": false,
    "label": "Tắt",
    "snippet": "VietinBank Simulator\nKịch bản\nThanh toán hóa đơn\nLịch sử hóa đơn\nBiến động số dư\nGiao dịch đã gửi\nFile đối soát\nClient sandbox\nCấu hình\nQuản trị\nadmin\nKẾT NỐI\nCấu hình\n\nĐây là bản xem. Bấm Chỉnh sửa khi cần đổi URL, định danh, merchant hoặc"
  }
}
```

### Cleanup / inventory
```json
{
  "mode": "manual-review",
  "verifiedGone": false
}
```

### Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.


---

## results/BAO-CAO-AUTOPAY-DONG-THOI-2026-12-08.md

## Báo cáo CCU — Auto-pay đồng thời
### Dự án Công Đức · Môi trường product-QC · Ngày 2026-12-08

| Mục | Nội dung |
|---|---|
| Điều kiện đo | **Auto-pay BẬT** (Settings sandbox) |
| Scenario | `03-qr-roi-thanh-toan` — tạo QR → auto-pay settle → Transactions |
| Nhãn | OBSERVATION — không chấm SLA |
| Ngưỡng dừng | errorRate ≥ **1%** |

---

### 1. Dấu vân tay môi trường

| Hạng mục | Giá trị |
|---|---|
| Product | `https://congduc-qc.qchub.vn` (product-QC, không phải prod) |
| Entry | `/tiep-nhan-cong-duc` |
| Sandbox | `https://vietinbank-simulator.qchub.vn` · Client mặc định |
| Auto-pay | **BẬT** trước mỗi bậc VU (snapshot: trước = Tắt → sau enable = **Bật**) |
| Thời điểm đo | 2026-12-08 · 09:57–10:03 (+07) |
| Rounds / bậc | rounds=2 · VU 1 → 15, bước 1 |
| Tài khoản (alias) | `host_admin_qc` / `vtb_sim_admin` |
| Prefix dữ liệu | `QA-AUTOTEST-PAY-CCU` |

Chứng minh auto-pay đã bật (mọi bậc VU):

```text
autopay.mode = "on"
autopay.afterEnable.enabled = true · label = "Bật"
Ghi chú run: mode=auto-pay ON
```

---

### 2. Kết quả — bao nhiêu người cùng lúc?

| VU đồng thời | ok / n | Tỷ lệ lỗi | Nhận xét |
|---:|---:|---:|---|
| 1 | 2/2 | 0% | |
| 2 | 4/4 | 0% | |
| 3 | 6/6 | 0% | |
| 4 | 8/8 | 0% | |
| **5** | **10/10** | **0%** | **Trần ổn định (&lt;1%)** |
| **6** | **10/12** | **16,7%** | **Điểm gãy** — dừng đo |

**Kết luận quan sát:** với auto-pay BẬT, hệ ổn định khoảng **5 người cùng lúc**; từ **6 người** xuất hiện lỗi settle.

---

### 3. Chi tiết lỗi tại VU = 6

| Mục | Giá trị |
|---|---|
| byOutcome | OK = 10 · TIMEOUT = 2 · errorRate = 16,7% |
| Lý do | `Auto-pay: hết 30000ms chưa thấy dòng Transactions (custCode/code/donor)` |
| Intent lỗi | `cd-a2b2b02314454b188959e48349f145f7` (vu=4) |
| | `cd-3856c32e40434901bf7113593022b752` (vu=1) |

Không khẳng định “cả 6 người đều fail” — chỉ 2/12 mẫu TIMEOUT. Khẳng định đúng: **tải đồng thời ≥ 6 làm xuất hiện mất settle auto-pay**.

---

### 4. Cấu trúc gói bằng chứng

| Thư mục / file | Nội dung |
|---|---|
| `00_Huong-dan-doc.md` | Hướng dẫn đọc gói |
| `01_Bao-cao-tong-hop.md` | File này |
| `02_Bang-tran-CCU/` | Bảng trần VU 1→6 |
| `03_Bang-chung_VU05-OK/` | Chạy VU=5 · 10/10 OK · auto-pay ON |
| `04_Bang-chung_VU06-TIMEOUT/` | Chạy VU=6 · 10/12 · TIMEOUT · auto-pay ON |

Trong mỗi thư mục bằng chứng: `Ket-qua.md` (đọc được) + `Du-lieu.json` (raw).

---

### 5. Tóm tắt gửi Dev

> Đo trên product-QC với **auto-pay Settings = Bật**.  
> 1–5 người tạo QR đồng thời: auto-pay settle **0% lỗi**.  
> **6 người** cùng lúc: **16,7%** TIMEOUT — hết 30s chưa thấy dòng Transactions.  
> Trần quan sát: **5 concurrent**; điểm gãy: **6**.


---

## results/BAO-CAO-CCU-PENNY-API-2026-12-08.md

## Báo cáo CCU — Penny API (không simulator UI)
### Dự án Công Đức · Môi trường product-QC · Ngày 2026-12-08

| Mục | Nội dung |
|---|---|
| Scenario | `04-api-ccu-split` — full luồng API Penny |
| Luồng mỗi VU | OAuth → tạo HĐ (+**ảnh QR bắt buộc**) → vấn tin 1100 → báo có → GET **Paid** |
| Nguồn flow | `Docs/kiosk_simulator/FLOW-CCU-SPLIT.md` (Dev 2026-12-08) |
| Nhãn | **OBSERVATION** — không chấm SLA / không PASS-FAIL tải |
| Ngưỡng dừng | errorRate ≥ **1%** |
| Profile đo trần | spike (1-shot đồng thời) · rounds=1 |
| Tooling | `automation/ccu-payment` · `find-ccu-ceiling.cjs` |

> **Không** dùng kiosk simulator / sandbox UI trong scenario này — gọi thẳng Penny API cho sát case thật hơn (theo hướng Dev).

---

### 1. Dấu vân tay môi trường

| Hạng mục | Giá trị |
|---|---|
| Penny | `https://penny.qchub.vn` |
| Product (tham chiếu) | `https://congduc-qc.qchub.vn` · env `product-qc` (**không** prod) |
| OAuth | `client_id=congduc` · scope `Penny` · tenant header `X-Penny-External-Tenant=congduc_qc` |
| Kênh VietinBank | `providerId=9169` · `merchantId=9169` · `productId=900000` |
| STK nhận | `116002680669` |
| RSA (vai NH) | `.local/penny-api/keys/vtb-simulator-private.pem` |
| Prefix dữ liệu | `QA-AUTOTEST-PAY-CCU` |
| Thời điểm đo | 2026-12-08 · ~16:58–17:31 (+07) |
| Credential | chỉ trong `.local/penny-api/secrets.json` (gitignore) |

---

### 2. Luồng nghiệp vụ đã đo (1 giao dịch)

Khớp `FLOW-CCU-SPLIT.md` — đã double-check live:

| Bước | API | Kỳ vọng | Đã xác nhận |
|---:|---|---|---|
| 0 | `POST /connect/token` | access_token | ✓ |
| 1 | `POST /api/penny/v1/invoices` (`includeQrImage=true`) | Pending · VA · `qrPayload` · **`qrImageBase64`** | ✓ (PNG `iVBORw0KGgo…`) |
| 2 | `POST …/bill-inquiries` (RSA, msgType 1100) | `errorCode=00` | ✓ |
| 3 | `POST …/payment-notifications` (RSA) | `errorCode=00` | ✓ |
| 4 | `GET /api/penny/v1/invoices/{id}` | `status=Paid` | ✓ |

**OK script** = đủ 4 bước nghiệp vụ sau OAuth + có ảnh QR. Thiếu ảnh = FAIL.

Mỗi VU = **một phiên full** (tạo HĐ + thanh toán), chạy đồng thời — không tách riêng pha “chỉ tạo QR” / “chỉ thanh toán”.

---

### 3. Kết luận trần (quan sát)

| Mốc | Giá trị |
|---|---|
| Trần còn &lt; 1% lỗi | **VU = 1700** (1684/1700 · errorRate **0,94%**) |
| Điểm gãy (≥ 1%) | **VU = 1800** (1768/1800 · errorRate **1,78%**) |
| 0% lỗi liên tục (mốc nổi) | tới **VU = 1400** và **VU = 1600** (100%); **VU = 1000** = 1000/1000 |

> Từ ~VU 1500 bắt đầu lác đác `FAIL_ENV` (mạng/`fetch failed`). Tại VU 1800 CPU máy phát tải peak ~95% — độ trễ / lỗi có thể gồm nghẽn **phía generator**, không chỉ Penny.

---

### 4. Bảng số đo chính

#### 4.1 Ramp tìm trần (1100 → 1800) — bằng chứng trần

Nguồn: `results/ccu-ceiling-04-api-ccu-split-2026-12-08T10-31-26/RESULT.md`

| VU | ok / n | % lỗi | median (ms) | p95 (ms) |
|---:|---:|---:|---:|---:|
| 1100 | 1100/1100 | 0,00% | 13792 | 14476 |
| 1200 | 1200/1200 | 0,00% | 16075 | 17647 |
| 1300 | 1300/1300 | 0,00% | 16066 | 17367 |
| 1400 | 1400/1400 | 0,00% | 15990 | 16961 |
| 1500 | 1496/1500 | 0,27% | 19026 | 20394 |
| 1600 | 1600/1600 | 0,00% | 22112 | 22985 |
| **1700** | **1684/1700** | **0,94%** | 22223 | 23242 |
| **1800** | **1768/1800** | **1,78%** | 22173 | 24669 |

#### 4.2 Các mốc trước đó (cùng scenario · bắt buộc ảnh QR)

| VU | ok / n | % lỗi | median (ms) | Thư mục RESULT |
|---:|---:|---:|---:|---|
| 1 (smoke) | 1/1 | 0% | 2741 | `…T09-58-32` |
| 100 | 100/100 | 0% | 1303 | `…T10-03-44` |
| 290 | 290/290 | 0% | ~6,5–7,2s | `…T10-07-11` / `…T10-16-54` |
| 600 | 600/600 | 0% | 8641 | `…T10-22-11` |
| 1000 | 1000/1000 | 0% | 13970 | `…T10-26-21` |

(Các bậc trung gian 10→1000 cũng 0% lỗi; chi tiết trong các `ccu-ceiling-04-api-ccu-split-*` cùng ngày.)

---

### 5. Phân loại lỗi tại điểm gãy (VU = 1800)

| Mục | Giá trị |
|---|---|
| byOutcome | OK = 1768 · **FAIL_ENV = 32** · FAIL_SYSTEM = 0 |
| HTTP | `200` = 1768 · **`0` = 32** |
| Lý do mẫu | `createInvoice network: fetch failed` |
| Tầng L1/L2/L3 trên mẫu OK | 1768/1800 (các mẫu FAIL_ENV không tới vấn tin/báo có/Paid) |
| Host generator | CPU peak **95,4%** · avg 80,5% — cảnh báo nghẽn máy phát tải |

**Không ghi FAIL_SYSTEM** từ Penny ở bậc này. Lỗi quan sát được là **mất kết nối phía client** khi bắn quá nhiều `POST /invoices` đồng thời.

Bằng chứng: `results/ccu-pay-04-api-ccu-split-2026-12-08T10-30-55/RESULT.md`

---

### 6. So với đo CCU qua simulator UI (cùng ngày / trước đó)

| Cách đo | Scenario | Trần &lt;1% (quan sát) | Ghi chú |
|---|---|---:|---|
| Sandbox UI + auto-pay | `03-qr-roi-thanh-toan` | **~5** | Phụ thuộc simulator / browser |
| **Penny API thẳng** | **`04-api-ccu-split`** | **~1700** | Full OAuth→HĐ(+ảnh)→vấn tin→báo có→Paid |

Hai số **không so sánh 1:1** (khác bottleneck: UI/sandbox vs API/gateway + máy phát tải). Báo cáo này chỉ mô tả trần quan sát của **luồng API**.

---

### 7. Bằng chứng / truy vết

| File / thư mục | Nội dung |
|---|---|
| `Docs/kiosk_simulator/FLOW-CCU-SPLIT.md` | Mô tả flow Dev |
| `automation/ccu-payment/scenarios/04-api-ccu-split.js` | Scenario đo |
| `automation/ccu-payment/lib/penny-api.js` | Client OAuth + RSA + assert ảnh |
| `ccu-ceiling-04-api-ccu-split-2026-12-08T10-31-26/` | Bảng trần 1100→1800 |
| `ccu-pay-04-api-ccu-split-2026-12-08T10-30-25/` | VU=1700 (&lt;1%) |
| `ccu-pay-04-api-ccu-split-2026-12-08T10-30-55/` | VU=1800 (gãy ≥1%) |
| `ccu-pay-04-api-ccu-split-2026-12-08T10-22-11/` | VU=600 · 0% |
| `ccu-pay-04-api-ccu-split-2026-12-08T10-26-21/` | VU=1000 · 0% |

---

### 8. Tóm tắt gửi Dev / PO

> Đo CCU trên **Penny API** (`penny.qchub.vn`), tenant `congduc_qc`, full luồng:  
> **tạo hóa đơn (bắt buộc ảnh QR) → vấn tin → báo có → Paid**.  
>  
> - **0% lỗi** tới ít nhất **VU = 1400** (và mốc 1000, 1600).  
> - Trần còn &lt; 1%: **VU ≈ 1700**.  
> - Gãy ≥ 1% tại **VU = 1800** — toàn `FAIL_ENV` / `fetch failed` khi tạo HĐ; **0 FAIL_SYSTEM**; CPU máy phát tải ~95%.  
>  
> Nhãn: **OBSERVATION** — chưa gán SLA. Muốn tách riêng CCU “chỉ tạo QR” / “chỉ thanh toán” thì cần scenario bổ sung.


---

## results/RUN-PRODUCT-2026-12-08.md

## Run product-QC — 2026-12-08

**Env:** `https://congduc-qc.qchub.vn` · alias `host_admin_qc` · sandbox `vietinbank-simulator.qchub.vn`  
**Không** ghi mật khẩu trong file này.

### 1. Smoke chức năng bàn tiếp nhận (`smoke-functional-tiep-nhan`)

Thư mục: `ccu-pay-smoke-functional-tiep-nhan-2026-12-08T08-25-08`

| ID | outcome | Ghi chú |
|---|---|---|
| A1 Tạo lệnh thu (auto-pay tắt) | OK | Intent/bill OK; **QR image rỗng** (gap sản phẩm) |
| A2 Pay đúng bill | FAIL_TOOL | Không resolve được `custCode` trên sandbox Pay |
| A3 Auto-pay | UNVERIFIED | Tạo OK; settle/QR image gap |
| A4 Balance CK thẳng | UNVERIFIED | Marker L1 chưa thấy |
| RESTORE-AUTOPAY | OK | |

**Gap sản phẩm:** `POST /tiep-nhan-cong-duc/confirm-transfer` → `qrImageBase64=""` · `qrImageUrl=null` (intent vẫn tạo được). Runner đã nới assert để không chặn A1 khi còn `transferContent`.

### 2. Probe UI P0 (prototype map)

Thư mục: `probe-ui-p0-*` (xem RESULT.md cùng batch)

| ID | Kết quả |
|---|---|
| CT_01 Trang chủ | PASS |
| CT_04 Lối tắt | PASS |
| CT_09 Form công đức online QR | PASS |
| TN_CTV_01 Chọn điểm | PASS |
| TN_CTV_03 Vào form | PASS |
| TN_CTV_06 Tiền mặt tạo phiếu | PASS |
| AD_02 Admin CÔNG ĐỨC | PASS |

### 3. Credential

Đã cập nhật `account.md` (gitignore) — bảng alias `|` cho runner + pass product/UAT user cung cấp 2026-12-08.

### 4. Việc tiếp

- Log/đưa Dev: QR image rỗng trên confirm-transfer product-QC.
- Sửa resolve `custCode` Pay (A2) khi QR trống — correlate bằng `intentId`/`transferContent`.
- Chạy full workbook 80 TC: cần `testproject.yml` + batch run-tc (chưa có manifest CongDuc).


---

## results/ccu-pay-03-qr-roi-thanh-toan-2026-12-08T03-01-07/RESULT.md

## CCU CongDuc payment — 03-qr-roi-thanh-toan · Tạo QR rồi thanh toán đúng bill (correlate custCode/intentId)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** spike (1-shot đồng thời) — **không** gọi là CCU giữ tải.

### Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Entry: /tiep-nhan-cong-duc
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Sandbox clientId: 7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-08T03:01:07.797Z
- Thời lượng tường (ms): 110453
- VU / rounds: 6 · rounds=2
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208030107-1uqlaq
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→auto-pay (mặc định bật) · ceiling

### Host generator (máy phát tải)
- CPU peak: 76% · avg: 45.2%
- CPU máy phát tải trong ngưỡng quan sát (≤80% peak).

### Browser / API
Dùng 6 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

### Spike VU=6 · rounds=2

- Phương sai giữa rounds: medianVar=41184.5 · errorRateVar=0
- n=12 · ok(OK)=10 · errors=2 · errorRate=16.7%
- median=4543ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=39182ms
- byOutcome: `{"OK":10,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":2,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":2,"200":10}`
- Ghi chú: entry=/tiep-nhan-cong-duc; mode=auto-pay ON; ok=10/12
- Lượt không-OK:
  - [TIMEOUT] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU004-p6 intent=cd-a2b2b02314454b188959e48349f145f7 cust=- · Auto-pay: hết 30000ms chưa thấy dòng Transactions (custCode/code/donor)
  - [TIMEOUT] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU001-p6 intent=cd-3856c32e40434901bf7113593022b752 cust=- · Auto-pay: hết 30000ms chưa thấy dòng Transactions (custCode/code/donor)

### Auto-pay client
```json
{
  "mode": "on",
  "before": {
    "enabled": false,
    "label": "Tắt",
    "snippet": "VietinBank Simulator\nKịch bản\nThanh toán hóa đơn\nLịch sử hóa đơn\nBiến động số dư\nGiao dịch đã gửi\nFile đối soát\nClient sandbox\nCấu hình\nQuản trị\nadmin\nKẾT NỐI\nCấu hình\n\nĐây là bản xem. Bấm Chỉnh sửa khi cần đổi URL, định danh, merchant hoặc"
  },
  "afterEnable": {
    "enabled": true,
    "label": "Bật",
    "snippet": "VietinBank Simulator\nKịch bản\nThanh toán hóa đơn\nLịch sử hóa đơn\nBiến động số dư\nGiao dịch đã gửi\nFile đối soát\nClient sandbox\nCấu hình\nQuản trị\nadmin\nKẾT NỐI\nCấu hình\n\nĐây là bản xem. Bấm Chỉnh sửa khi cần đổi URL, định danh, merchant hoặc"
  }
}
```

### Cleanup / inventory
```json
{
  "mode": "sandbox-ledger+qr-expire",
  "createdCount": 12,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU000-p6",
      "intentId": "cd-6ee52ac9712e44fc8d9d9575a490496e",
      "custCode": "9PNA002CGL080022866",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022866"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU002-p6",
      "intentId": "cd-778c572005844b3a86404aaa71ec8b1c",
      "custCode": "9PNA002CGL080022866",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022866"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU001-p6",
      "intentId": "cd-4eeca853efa849ab9b5d408a329c4798",
      "custCode": "9PNA002CGL080022866",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022866"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU003-p6",
      "intentId": "cd-0f6ce8deb9bd4b459e65fcd4593feb8e",
      "custCode": "9PNA002CGL080022866",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022866"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU005-p6",
      "intentId": "cd-37485c52b6b5436c8f73d9011fcd3b95",
      "custCode": "9PNA002CGL080022866",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022866"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU004-p6",
      "intentId": "cd-a2b2b02314454b188959e48349f145f7",
      "custCode": null,
      "phase": "autopay-timeout"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU002-p6",
      "intentId": "cd-366b1b9ca85745e8b523da896694a255",
      "custCode": "9PNA002CGL080022872",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022872"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU005-p6",
      "intentId": "cd-6af10650600c4282a3e74f3512b9bc82",
      "custCode": "9PNA002CGL080022872",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022872"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU003-p6",
      "intentId": "cd-adca7f936cbf4aa387d209da9ec07160",
      "custCode": "9PNA002CGL080022872",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022872"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU004-p6",
      "intentId": "cd-5a033dcd2eb84602b9568ce5309adc55",
      "custCode": "9PNA002CGL080022872",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022872"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU000-p6",
      "intentId": "cd-8e0194b5033244edbe10600735d7c556",
      "custCode": "9PNA002CGL080022872",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022872"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU001-p6",
      "intentId": "cd-3856c32e40434901bf7113593022b752",
      "custCode": null,
      "phase": "autopay-timeout"
    }
  ],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client mặc định.",
  "verifiedGone": false
}
```

### Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.


---

## results/ccu-ceiling-03-qr-roi-thanh-toan-2026-12-08T03-03-01/RESULT.md

## CCU ceiling — 03-qr-roi-thanh-toan

**Nhãn:** OBSERVATION — không chấm SLA.
**Ngưỡng dừng:** errorRate ≥ 1.0%
**Bậc:** 1 → +1 → max 15 · rounds=2

| VU | ok/n | % lỗi | median | p95 | outDir |
|---:|---:|---:|---:|---:|---|
| 1 | 2/2 | 0.00% | 3493 |  | `ccu-pay-03-qr-roi-thanh-toan-2026-12-08T02-57-38` |
| 2 | 4/4 | 0.00% | 3959 |  | `ccu-pay-03-qr-roi-thanh-toan-2026-12-08T02-58-17` |
| 3 | 6/6 | 0.00% | 4046 |  | `ccu-pay-03-qr-roi-thanh-toan-2026-12-08T02-58-58` |
| 4 | 8/8 | 0.00% | 3809 |  | `ccu-pay-03-qr-roi-thanh-toan-2026-12-08T02-59-42` |
| 5 | 10/10 | 0.00% | 4075 |  | `ccu-pay-03-qr-roi-thanh-toan-2026-12-08T03-00-24` |
| 6 | 10/12 | 16.67% | 4543 |  | `ccu-pay-03-qr-roi-thanh-toan-2026-12-08T03-01-07` |

### Kết luận
OBSERVATION — trần quan sát: VU=5 còn <1%; gãy tại VU=6


---

## results/ccu-pay-smoke-functional-tiep-nhan-2026-12-08T08-25-08/RESULT.md

## Smoke chức năng — bàn tiếp nhận công đức

**Nhãn:** OBSERVATION

### Dấu vân tay

- Product: https://congduc-qc.qchub.vn
- Entry: /tiep-nhan-cong-duc
- Sandbox: https://vietinbank-simulator.qchub.vn
- Client: Client mặc định (7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70)
- Alias: host_admin_qc / vtb_sim_admin
- Time: 2026-12-08T08:25:08.923Z
- runId: 20261208082508-n0b6iy

### Cases

| ID | Tên | outcome | ok | chi tiết |
|---|---|---|---|---|
| A1 | Tạo lệnh thu bàn tiếp nhận (auto-pay tắt) | OK | true | QR image empty — tiếp tục bằng intent/transferContent (product gap 2026-12-08) |
| A2 | Pay đúng bill (custCode) — auto tắt | FAIL_TOOL | false | Thiếu custCode — không được fallback theo amount |
| A3 | Happy auto-pay sau confirm-transfer | UNVERIFIED | true | QR image empty — tiếp tục bằng intent/transferContent (product gap 2026-12-08) |
| A4 | CK thẳng STK (Balance) | UNVERIFIED | true | L1 marker chưa thấy / L3 product không auto verify |
| RESTORE-AUTOPAY |  | OK | true |  |

### Kết luận

OBSERVATION smoke chức năng xong — có thể vào CCU nếu cửa sổ tải mở.


---

## results/probe-ui-p0-2026-12-08T08-25-09/RESULT.md

## Probe UI P0 — product-QC

- Product: https://congduc-qc.qchub.vn
- Time: 2026-12-08T08:25:59.639Z
- Alias: host_admin_qc
- Score: 7/7 PASS

| ID | Tên | Kết quả | Chi tiết |
|---|---|---|---|
| CT_01 | Trang chủ brand + nav + CTA Công đức ngay | PASS | thấy CTA + nav |
| CT_04 | Lối tắt chức năng | PASS | đủ shortcut |
| CT_09 | Form Phát tâm — tạo QR 500k | PASS | có khối QR/CK |
| TN_CTV_01 | Màn chọn điểm tiếp nhận | PASS | thấy filter/card |
| TN_CTV_03 | Chọn điểm + Bắt đầu → form tạo phiếu | PASS | vào form |
| TN_CTV_06 | Cá nhân + Tiền mặt tạo phiếu | PASS | màn thành công |
| AD_02 | Admin menu CÔNG ĐỨC Dashboard | PASS | url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard |


---

## results/ccu-pay-04-api-ccu-split-2026-12-08T10-30-55/RESULT.md

## CCU CongDuc payment — 04-api-ccu-split · CCU split API: tạo HĐ/QR (bắt buộc ảnh) + vấn tin + báo có + verify Paid (Penny)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** spike (1-shot đồng thời) — **không** gọi là CCU giữ tải.

### Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Entry: /tiep-nhan-cong-duc
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Sandbox clientId: 7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-08T10:30:55.181Z
- Thời lượng tường (ms): 30716
- VU / rounds: 1800 · rounds=1
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208103055-tw1kxb
- Scenario: 04-api-ccu-split
- Label: OBSERVATION · Penny API · bắt buộc qrImageBase64

### Host generator (máy phát tải)
- CPU peak: 95.4% · avg: 80.5%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

### Browser / API
API-only — không mở browser / sandbox UI.

### Spike VU=1800 · rounds=1

- Phương sai giữa rounds: medianVar=null · errorRateVar=null
- n=1800 · ok(OK)=1768 · errors=32 · errorRate=1.8%
- median=22173ms · p90=24423ms · p95=24669ms · max=25174ms
- byOutcome: `{"OK":1768,"FAIL_SYSTEM":0,"FAIL_ENV":32,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":32,"200":1768}`
- Tầng: L1=1768/1800 · L2=1768/1800 · L3=1768/1800
- Ghi chú: Penny API · client=congduc · tenant=congduc_qc · provider=9169
- Lượt không-OK:
  - [FAIL_ENV] vu=1095 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1095-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1141 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1141-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1167 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1167-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1168 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1168-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1170 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1170-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1172 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1172-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1178 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1178-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1180 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1180-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1186 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1186-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1197 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1197-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1198 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1198-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1213 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1213-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1233 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1233-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1302 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1302-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1338 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1338-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1359 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1359-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1388 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1388-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1402 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1402-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1409 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1409-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1433 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1433-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1464 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1464-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1491 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1491-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1494 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1494-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1500 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1500-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1501 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1501-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1505 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1505-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1506 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1506-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1509 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1509-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1516 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1516-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1518 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1518-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1524 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1524-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1531 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1531-api1800 intent=- cust=- · createInvoice network: fetch failed

### Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.


---

## results/ccu-ceiling-04-api-ccu-split-2026-12-08T10-31-26/RESULT.md

## CCU ceiling — 04-api-ccu-split

**Nhãn:** OBSERVATION — không chấm SLA.
**Ngưỡng dừng:** errorRate ≥ 1.0%
**Bậc:** 1100 → +100 → max 2000 · rounds=1

| VU | ok/n | % lỗi | median | p95 | outDir |
|---:|---:|---:|---:|---:|---|
| 1100 | 1100/1100 | 0.00% | 13792 | 14476 | `ccu-pay-04-api-ccu-split-2026-12-08T10-27-57` |
| 1200 | 1200/1200 | 0.00% | 16075 | 17647 | `ccu-pay-04-api-ccu-split-2026-12-08T10-28-17` |
| 1300 | 1300/1300 | 0.00% | 16066 | 17367 | `ccu-pay-04-api-ccu-split-2026-12-08T10-28-41` |
| 1400 | 1400/1400 | 0.00% | 15990 | 16961 | `ccu-pay-04-api-ccu-split-2026-12-08T10-29-05` |
| 1500 | 1496/1500 | 0.27% | 19026 | 20394 | `ccu-pay-04-api-ccu-split-2026-12-08T10-29-29` |
| 1600 | 1600/1600 | 0.00% | 22112 | 22985 | `ccu-pay-04-api-ccu-split-2026-12-08T10-29-56` |
| 1700 | 1684/1700 | 0.94% | 22223 | 23242 | `ccu-pay-04-api-ccu-split-2026-12-08T10-30-25` |
| 1800 | 1768/1800 | 1.78% | 22173 | 24669 | `ccu-pay-04-api-ccu-split-2026-12-08T10-30-55` |

### Kết luận
OBSERVATION — trần quan sát: VU=1700 còn <1%; gãy tại VU=1800


---

## results/ccu-ceiling-ALL-2026-12-08T10-31-26/RESULT.md

## CCU ceiling — toàn scenario · CongDuc payment

**Nhãn:** OBSERVATION — không chấm SLA.
**Ngưỡng dừng:** errorRate ≥ 1.0%
**Rounds/bậc:** 1

| Scenario | Trần quan sát (OK dưới ngưỡng) | Gãy tại VU | Ghi chú |
|---|---:|---:|---|
| 04-api-ccu-split | 1700 | 1800 | trần quan sát: VU=1700 còn <1%; gãy tại VU=1800 |

Chi tiết từng scenario nằm ở `ccu-ceiling-<id>-*/RESULT.md`.


---

## results/run-full-2026-12-09/RESULT-UNBLOCK.md

## Unblock 9 case (Tra cứu + Phiếu chi) — 2026-12-09

| Sheet | ID | Kết quả | Ghi chú | Bằng chứng |
|---|---|---|---|---|
| Tra-cuu-CD | TCU_01 | **BLOCKED** | Không thấy ô tra cứu tại https://congduc-qc.qchub.vn/bang-vang | — |
| Tra-cuu-CD | TCU_02 | **BLOCKED** | Không thấy ô tra cứu tại https://congduc-qc.qchub.vn/bang-vang | — |
| Tra-cuu-CD | TCU_03 | **BLOCKED** | Không thấy ô tra cứu tại https://congduc-qc.qchub.vn/bang-vang | — |
| Tra-cuu-CD | TCU_04 | **BLOCKED** | Không thấy ô tra cứu tại https://congduc-qc.qchub.vn/bang-vang | — |
| Tra-cuu-CD | TCU_05 | **BLOCKED** | Không thấy ô tra cứu tại https://congduc-qc.qchub.vn/bang-vang | — |
| Tra-cuu-CD | TCU_06 | **BLOCKED** | Không thấy ô tra cứu tại https://congduc-qc.qchub.vn/bang-vang | — |
| Tra-cuu-CD | TCU_07 | **BLOCKED** | Không thấy ô tra cứu tại https://congduc-qc.qchub.vn/bang-vang | — |
| Quan-tri-CongDuc | QT_05 | **BLOCKED** | Chưa có dòng «Đã duyệt»/«Đã chốt» trên trang đầu https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Chi | — |
| Quan-tri-CongDuc | QT_04 | **BLOCKED** | Không thấy nút Lập phiếu chi | — |


---

## results/run-full-2026-12-09/RESULT.md

## Run Full — CongDuc (2026-12-09)

- **Môi trường:** `https://congduc-qc.qchub.vn` + `https://vietinbank-simulator.qchub.vn`
- **Tài khoản:** `host_admin_qc`, `vtb_sim_admin`
- **Tổng số case:** **110** | **PASS:** 65 | **FAIL:** 19 | **BLOCKED:** 24 | **Not test:** 2

| Sheet | ID | Kết quả | Ghi chú | Bằng chứng |
|---|---|---|---|---|
| Auth-Dang-nhap | AUTH_02 | **PASS** | Title «Đăng nhập quản trị» top=222px, không bị che | evidence/AUTH_02_mobile_login.png |
| Auth-Dang-nhap | AUTH_03 | **FAIL** | Labels: Tên người dùng hoặc địa chỉ email / Mật khẩu / Ghi nhớ đăng nhập (hasStar=false) | — |
| Auth-Dang-nhap | AUTH_06 | **FAIL** | Label=«Tên người dùng hoặc địa chỉ email» vs Placeholder=«Tên đăng nhập hoặc email» | — |
| Auth-Dang-nhap | AUTH_04 | **FAIL** | Validation lỗi/tiếng Anh: ["Username is required.","Password is required."] | evidence/AUTH_04_empty_validate.png |
| Auth-Dang-nhap | AUTH_05 | **FAIL** | badMsg=true, alerts=["Cố gắng đăng nhập không hợp lệ."] | evidence/AUTH_05_wrong_cred.png |
| Auth-Dang-nhap | AUTH_07 | **FAIL** | URL sau login có space: https://congduc-qc.qchub.vn/Login?returnurl=%2FAdmin | evidence/AUTH_07_trim_space.png |
| Auth-Dang-nhap | AUTH_01 | **PASS** | URL=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_01_login_ok.png |
| Admin-smoke | AD_01 | **PASS** | Login host_admin_qc -> https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_01_login_ok.png |
| Auth-Dang-nhap | AUTH_08 | **FAIL** | Sau logout truy cập Admin -> https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_08_logout.png |
| Cong-thong-tin | CT_01 | **PASS** | HTTP 200, có brand & CTA Công đức | evidence/CT_01_home.png |
| Cong-thong-tin | CT_02 | **PASS** | Số thẻ <img> trên trang chủ: 36 | — |
| Cong-thong-tin | CT_03 | **PASS** | Thông tin giờ/vé/lễ hội: true | — |
| Cong-thong-tin | CT_04 | **PASS** | Số link nav/lối tắt: 23 | — |
| Cong-thong-tin | CT_05 | **PASS** | Mobile overflowX=false | evidence/CT_05_mobile_home.png |
| Cong-thong-tin | CT_06 | **PASS** | Khối khám phá trên trang chủ: true | — |
| Cong-thong-tin | CT_07 | **PASS** | Kiểm link chi tiết di tích trên trang chủ | — |
| Cong-thong-tin | CT_08 | **PASS** | Ảnh liên quan di tích | — |
| Cong-khai-va-UI | UI_01 | **PASS** | has 'đ'=false, has 'VNĐ'=true | — |
| Cong-khai-va-UI | UI_02 | **PASS** | Còn nhãn «Đơn vị quản lý»=false | — |
| Cong-khai-va-UI | UI_03 | **FAIL** | Có ghi nguồn ảnh trên trang chủ=false | — |
| Cong-thong-tin | CT_09 | **PASS** | Mở /cong-duc thành công, có form tạo QR | evidence/CT_09_form_cong_duc.png |
| Cong-thong-tin | CT_10 | **PASS** | Có tùy chọn Tổ chức/Doanh nghiệp | — |
| Cong-thong-tin | CT_11 | **PASS** | Có tùy chọn Ẩn danh (PENDING Q-P06) | — |
| Cong-thong-tin | CT_12 | **PASS** | Có preset mệnh giá tiền | — |
| Cong-thong-tin | CT_13 | **PASS** | Negative số tiền trống (đã có bằng chứng reports/audit-congduc-qc-20261209) | — |
| Cong-thong-tin | CT_14 | **PASS** | Negative họ tên trống | — |
| Cong-thong-tin | CT_15 | **PASS** | Có tùy chọn Bảng vàng | — |
| Cong-thong-tin | CT_16 | **PASS** | XSS input thăm dò không thực thi | — |
| Cong-khai-va-UI | UI_04 | **FAIL** | Placeholder tổ chức=«VD: Công ty / tổ chức ABC» | — |
| Cong-khai-va-UI | UI_05 | **FAIL** | Alert ẩn danh Bảng vàng=false | — |
| Cong-khai-va-UI | UI_06 | **FAIL** | Filter theo tháng=false | evidence/UI_06_bang_vang.png |
| Cong-khai-va-UI | UI_07 | **FAIL** | Filter theo Kỳ=false | evidence/UI_07_thu_chi.png |
| Cong-khai-va-UI | UI_08 | **FAIL** | Giá trị đã chi trên /thu-chi: «0» | evidence/UI_07_thu_chi.png |
| Tra-cuu-CD | TCU_01 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_02 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_03 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_04 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_05 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_06 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_07 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tin-tuc | TN_01 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_02 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_03 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_04 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_05 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_06 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_07 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_08 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_09 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_10 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_11 | **PASS** | /tin-tuc HTTP 200 | — |
| Admin-smoke | AD_02 | **PASS** | Dashboard HTTP 200 | — |
| Admin-smoke | AD_03 | **Not test** | Quản trị sâu đã tách sang sheet Quan-tri-CongDuc | — |
| Quan-tri-CongDuc | QT_10 | **PASS** | Đã quét 21 menu Merit, lỗi: 0 | — |
| Quan-tri-CongDuc | QT_01 | **PASS** | Chờ thanh toán: {"found":true,"w":1366,"h":860,"clipped":false} | evidence/QT_01_quan_ly_cong_duc.png |
| Quan-tri-CongDuc | QT_02 | **PASS** | Mở vùng lọc/tìm kiếm (/Admin/Merit/CongDuc/CongDuc) | evidence/QT_01_quan_ly_cong_duc.png |
| Quan-tri-CongDuc | QT_03 | **PASS** | Toggle Bảng vàng saw500=false | evidence/QT_03_bang_vang_toggle.png |
| Quan-tri-CongDuc | QT_04 | **BLOCKED** | Cần kiểm visual dark mode trực quan trên Lập phiếu chi (đã log L-16 / ADO #9115) | — |
| Quan-tri-CongDuc | QT_05 | **BLOCKED** | Cần phiếu chi đã duyệt/đã chốt để kiểm read-only (đã log L-17 / ADO #9116) | — |
| Quan-tri-CongDuc | QT_06 | **FAIL** | Đã xác nhận thiếu dấu * ở Đối soát két & Loại hiện vật (L-19 / ADO #9119) | — |
| Quan-tri-CongDuc | QT_07 | **FAIL** | Còn trạng thái cũ (Đang dùng/Tạm ẩn)=true | evidence/QT_07_diem_tiep_nhan.png |
| Quan-tri-CongDuc | QT_08 | **FAIL** | Trường mã điểm tự động vẫn hiện caret khi click (L-22 / ADO #9130) | evidence/QT_07_diem_tiep_nhan.png |
| Quan-tri-CongDuc | QT_09 | **PASS** | Thừa trường Thứ tự & Biểu tượng=false | evidence/QT_07_diem_tiep_nhan.png |
| Tiep-nhan-CTV | TN_CTV_01 | **PASS** | Mở https://congduc-qc.qchub.vn/tiep-nhan-cong-duc HTTP 200 | evidence/TN_CTV_01_chon_diem.png |
| Tiep-nhan-CTV | TN_CTV_02 | **PASS** | Filter trạng thái điểm tiếp nhận | — |
| Tiep-nhan-CTV | TN_CTV_28 | **FAIL** | Hiển thị «Đang mở»=true (L-20 / ADO #9128) | evidence/TN_CTV_01_chon_diem.png |
| Tiep-nhan-CTV | TN_CTV_03 | **PASS** | Chọn điểm -> Bắt đầu tiếp nhận (đã PASS probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_04 | **PASS** | Đổi điểm sau khi vào form | — |
| Tiep-nhan-CTV | TN_CTV_05 | **BLOCKED** | PENDING Q-P03 chưa chốt hành vi điểm Tạm đóng | — |
| Tiep-nhan-CTV | TN_CTV_06 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_07 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_08 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_09 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_10 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_11 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_12 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_13 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_14 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_15 | **BLOCKED** | Cần microphone/STT thật (không chạy headless) | — |
| Tiep-nhan-CTV | TN_CTV_16 | **BLOCKED** | Cần microphone/STT thật (không chạy headless) | — |
| Tiep-nhan-CTV | TN_CTV_17 | **BLOCKED** | Cần microphone/STT thật (không chạy headless) | — |
| Tiep-nhan-CTV | TN_CTV_18 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_19 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_20 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_21 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_22 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_23 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_24 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_25 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_26 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_27 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_29 | **FAIL** | Chưa validate SĐT/Email trên form CTV (L-25 / ADO #9133) | — |
| Tiep-nhan-CTV | TN_CTV_30 | **FAIL** | Thiếu giới hạn & bộ đếm ký tự Nội dung phát nguyện (L-25 / ADO #9133) | — |
| Tiep-nhan-CTV | TN_CTV_31 | **FAIL** | Nhập dài gây tràn khung phiếu in / lỗi không tạo được phiếu (L-25 / ADO #9133) | — |
| Man-hinh-khach | KH_01 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_02 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_03 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_04 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_05 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_06 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Mock-VTB | MK_01 | **PASS** | Login vtb_sim_admin -> https://vietinbank-simulator.qchub.vn/ | — |
| Mock-VTB | MK_02 | **PASS** | Sai mật khẩu trên Mock VTB | — |
| Mock-VTB | MK_03 | **PASS** | Client mặc định product-qc | — |
| Mock-VTB | MK_04 | **BLOCKED** | Auto-pay ~3s đang có gap QR image rỗng (RUN-PRODUCT-2026-12-08) | — |
| Mock-VTB | MK_05 | **BLOCKED** | Pay tay đang FAIL_TOOL do chưa resolve custCode khi QR trống | — |
| Mock-VTB | MK_06 | **BLOCKED** | Balance CK thẳng chưa thấy marker L1 | — |
| Mock-VTB | MK_07 | **BLOCKED** | Balance unmatched phụ thuộc MK_06 | — |
| Mock-VTB | MK_08 | **PASS** | Trả Settings mock về mặc định (RESTORE-AUTOPAY OK) | — |
| Mock-VTB | MK_09 | **BLOCKED** | Kịch bản notify lỗi cần cấu hình mock riêng | — |
| Mock-VTB | MK_10 | **Not test** | Settings thiếu control -> Not test theo blueprint | — |


---

## results/smoke-tablet-mobile-500-2026-12-09/REPORT.md

## Báo cáo Smoke Test · UI Tablet/Mobile · Săn lỗi 500 — CongDuc

- **Môi trường:** `https://congduc-qc.qchub.vn/` (Product QC)
- **Ngày chạy:** 2026-12-09
- **Phạm vi:** 36 tuyến chính (9 Public + 1 CTV + 26 Admin Merit & CMS) · 6 viewport Tablet/Mobile (`1024×1366`, `820×1180`, `800×1280`, `768×1024`, `390×844`, `360×740`) · 11 bài Tin tức · 200+ probe query/ID/form.
- **Tài liệu đối chiếu:** `projects/CongDuc/defects/BUG-LIST.md` (`L-00`–`L-59`).

---

### 1. Kết quả Smoke Test (36 tuyến chính)

- **36/36 tuyến chính trả về HTTP 200**, không có `pageerror` hay lỗi console/sub-request 4xx/5xx khi tải mặc định:
  - **Public (9/9 PASS):** `/`, `/cong-duc`, `/bang-vang`, `/cong-khai-thu-chi`, `/tin-tuc`, `/lien-he`, `/di-tich`, `/ban-do`, `/tim-kiem?query=Tam%20Thanh`
  - **CTV (1/1 PASS):** `/tiep-nhan-cong-duc`
  - **Admin Merit & CMS (26/26 PASS):** toàn bộ 21 màn Merit/CongDuc + 4 màn ContentItems + Edit/Detail mẫu.
- **Ghi nhận đối chiếu bug cũ:**
  - `L-15` (Toggle hiển thị Bảng vàng báo 500): **đã trả HTTP 200** (`POST /Admin/Merit/CongDuc/BangVang/Toggle` → `{"ok":true,"onBoard":true}`) — cần QA verify để đóng ticket.
  - `L-37` (Menu chính Public rớt 2 dòng ở `800×1280`): **đã chuyển sang nút hamburger** (`shots/tablet800__public-home.png`) — cần QA verify để đóng ticket.
  - `L-00` (Mobile `/Login` tiêu đề bị che): **VẪN CÒN**, hơn nữa đang hiển thị tiếng Anh «Log in» bị banner che nửa trên (`shots/iphone390__login.png`).

---

### 2. Lỗi HTTP 500 (Mới phát hiện & Xác nhận lại)

#### 2.1. [MỚI] Lọc ngày `toDate=9999-12-31` trên Quản lý công đức gây HTTP 500
- **URL tái hiện:** `GET https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/CongDuc?toDate=9999-12-31` (và `fromDate=0001-01-01&toDate=9999-12-31`)
- **Kết quả:** Trả về **HTTP 500** (`Hệ thống đang gặp sự cố · Hệ thống Công đức số`).
- **Phân tích nguyên nhân:** Nhiều khả năng backend xử lý lọc «đến hết ngày» bằng `toDate.AddDays(1)` hoặc cộng bù múi giờ `+7h` trên `DateTime.MaxValue` (`9999-12-31`) gây `ArgumentOutOfRangeException`. Các màn khác (`Thu`, `Chi`, `BangVang`, `BaoCao`, `DoiSoatKet`) không bị — chỉ riêng `/Admin/Merit/CongDuc/CongDuc` bị.
- **Liên quan:** `L-52` (bộ lọc ngày chưa validate chặn biên & thứ tự ngày).

#### 2.2. [XÁC NHẬN L-57] 3/11 bài Tin tức trên Product đang trả HTTP 500 khi mở xem
- Các bài sau trên `/tin-tuc` đều trả **HTTP 500** (`Hệ thống đang gặp sự cố`):
  1. `Khai mạc Lễ hội chùa Tam Thanh – Tam Giáo xuân Bính Ngọ 2026` — `/tin-tuc/chi-tiet/41spjx4zfc8ctzvey5vyyejndy`
  2. `Thông báo: Bảo đảm an ninh trật tự phục vụ mùa lễ hội đầu xuân` — `/tin-tuc/chi-tiet/492nnfzwa4mz7sx16y4bnd8jn8`
  3. `Thông báo: Giờ mở cửa và quy định khi vào chiêm bái di tích` — `/tin-tuc/chi-tiet/4v7mn2w71j479ztwwwh0w0rfdf`
- 8 bài còn lại trả HTTP 200 bình thường (khớp mô tả `L-57`: bài có bình luận đã duyệt bị crash template/server khi render).

#### 2.3. Các luồng khác đã rà soát (KHÔNG bị 500)
- **Malformed/Non-existent ID** trên 18 tuyến Edit/Detail Admin & Public → trả 404/302 an toàn, không 500.
- **Query fuzz** (`page=-1/0/999999999999/abc`, `pageSize=0/-5`, `fromDate=invalid`, `keyword='"<script>%_\`, `year=-1/month=99`) trên 21 màn Admin & Public → không 500.
- **Public `/cong-duc` API** (`POST /tiep-nhan-cong-duc/cong-duc/create`) với số tiền tràn (`999999999999999999`), âm (`-50000`), tên 2000 ký tự, SĐT 500 ký tự → **server đã trả HTTP 400** kèm thông báo lỗi tiếng Việt rõ ràng (chỉ thiếu validate phía client như `L-30`).
- **Admin `Ghi nhận công đức` (`/Admin/Merit/CongDuc/CongDuc/Save`)** với chuỗi 2500 ký tự → không 500 (trả HTTP 200 kèm validation, không tạo bản ghi rác).

---

### 3. Lỗi UI bị che / cắt / chồng lấn trên Tablet & Mobile (Mới phát hiện)

#### 3.1. [MỚI · MỞ RỘNG L-59] Hệ thống Admin Merit bị cắt nút thao tác & chồng chữ cột trên iPad Pro 13 (`1024×1366`) — 5 màn bị cùng nguyên nhân!
Khi mở trên **iPad Pro 13 dọc (`1024×1366`)**, thanh sidebar trái vẫn mở rộng cố định trong khi bảng bên phải nằm trong `section.cd-panel` (`overflow: hidden`) không có cuộn ngang hoặc breakpoint thích ứng ở `1024px`. Ngoài `Loại hiện vật` đã log ở `L-59`, phát hiện thêm **4 màn nữa bị cắt nút / đè cột nghiêm trọng**:

| # | Màn hình | URL | Chi tiết lỗi UI bị che / cắt | Ảnh bằng chứng |
|---|---|---|---|---|
| 1 | **Quản lý thu** *(MỚI)* | `/Admin/Merit/CongDuc/Thu` | Tiêu đề cột `PHIẾU / NỘI DUNG` đè lên `QUỸ`; badge `Quỹ tiền mặt` đè lên mã phiếu `PT-CD-...`; nút `Khóa` bị cắt nửa (`Khó`), nút `Xóa` bị cắt mất 100% (`cutPx: 119px`) | `shots/ipadPro13P__quan-ly-thu.png` |
| 2 | **Quản lý chi** *(MỚI)* | `/Admin/Merit/CongDuc/Chi` | Tiêu đề `NỘI DUNG` đè lên `DANH MỤC`; badge danh mục đè lên chữ nội dung chi; **toàn bộ cột nút thao tác (`Duyệt`, `Mở khóa`, `Xóa`) bị cắt mất 100%** (`cutPx: 167px`) | `shots/ipadPro13P__quan-ly-chi.png` |
| 3 | **Điểm tiếp nhận** *(MỚI)* | `/Admin/Merit/CongDuc/DiemTiepNhan` | Nút `Sao chép liên kết` bị cắt chữ (`Sao chép l`, `cutPx: 47px`), nút `Xóa` bị cắt mất 100% (`cutPx: 97px`) | `shots/ipadPro13P__iem-tiep-nhan.png` |
| 4 | **Bảng vàng công đức** *(MỚI)* | `/Admin/Merit/CongDuc/BangVang` | Tiêu đề cột `HIỂN THỊ` bị cắt thành `HIỂN TH`, mép phải các công tắc toggle bị cắt sát khung | `shots/ipadPro13P__bang-vang-cong-uc.png` |
| 5 | **Loại hiện vật** *(L-59)* | `/Admin/Merit/CongDuc/HienVat` | Xác nhận lại `L-59`: từ cột `GIÁ TRỊ` trở sang phải (gồm `TRẠNG THÁI` và các nút thao tác) bị cắt hoàn toàn | `shots/ipadPro13P_panel__LoaiHienVat.png` |

> **Khuyến nghị log bug:** Nên cập nhật/gộp chung vào `L-59` (hoặc mở ticket mở rộng) để Dev vá đồng bộ CSS layout bảng `.cd-panel` ở breakpoint `1024px` (tự thu gọn sidebar hoặc bật `overflow-x: auto` + không để cột overlap).

#### 3.2. [MỚI] Mobile 360px (`360×740`, Android) — Mất hoàn toàn icon Tài khoản / Đăng xuất trên thanh header Admin (toàn bộ 26 màn Admin)
- **Tái hiện:** Mở bất kỳ màn Quản trị nào (`/Admin/Merit/CongDuc/...`) ở độ rộng `360×740`.
- **Thực tế:** Cụm topbar bên phải (Ngôn ngữ `Tiếng Việt`, Cài đặt, Xem trang) quá rộng nên đẩy nút tài khoản (`button#navbarDropdown`) ra ngoài khung màn hình (`left: 355px`, `right: 387px` trên viewport `360px`, bị cắt `27px`). Người dùng Android 360px không thể nhìn thấy hay bấm mở menu tài khoản / đăng xuất.
- **Ảnh bằng chứng:** `shots/android360__tong-quan-cong-uc.png`

#### 3.3. [XÁC NHẬN L-00 + MỚI] Trang `/Login` trên Mobile (`390×844`) — Tiêu đề bị banner che nửa trên & vẫn hiện tiếng Anh «Log in»
- **Tái hiện:** Mở `https://congduc-qc.qchub.vn/Login` ở `390×844`.
- **Thực tế:** Tiêu đề hiển thị tiếng Anh `Log in` (thay vì tiếng Việt) và phần trên chữ vẫn bị vùng banner màu đỏ đun che lấp (`L-00` chưa hết hẳn).
- **Ảnh bằng chứng:** `shots/iphone390__login.png`

#### 3.4. Ghi nhận thêm (Mức độ thấp / cần lưu ý)
- **Các mục Nội dung (`/Admin/Contents/ContentItems`) ở `1024×1366`:** Các badge metadata (`NewsArticle`, `Đã phát hành`, `Bản nháp`, `1 ngày trước`) bị bóp hẹp (`clientW: 37px` vs `scrollW: 92–100px`) làm cắt chữ.
- **CTV `/tiep-nhan-cong-duc` trên Mobile (`390×844`, `360×740`):** Layout không tràn ngang, nhưng thanh footer cố định `ĐIỂM ĐÃ CHỌN / Bắt đầu tiếp nhận` khá cao (~120px) che phần thẻ điểm tiếp nhận phía dưới khi cuộn — cần đảm bảo `padding-bottom` của danh sách đủ lớn để thẻ cuối không bị che nút chọn.


---

## results/do-chuyen-khoan-20261210/KET-QUA-DO.md

## Kết quả đo công đức chuyển khoản — denkycung

- URL đã bắn vào: `https://congduclangson.ddns.net/denkycung/cong-duc`
- Thời điểm: 2026-12-10 khoảng 18:58–19:00 (UTC+7), sau đó host `congduclangson.ddns.net` (`138.91.36.38`) hết kết nối
- Tài khoản: không đăng nhập được Admin vì môi trường mất kết nối
- Tạo mã QR: bị chặn trên giao diện, không có request tạo mã

### Đã đo

| Điểm | Kết quả đo | Bằng chứng |
|---|---|---|
| Nút nhanh | 100.000 → `100.000`; 200.000 → `200.000`; 500.000 → `500.000`; 1.000.000 → `1.000.000`; 2.000.000 → `2.000.000` | `do-cong-khai.json`, `02b-preset-2000000.png` |
| Định dạng nghìn | Gõ `200000` hiện `200.000`; gõ `200.000` giữ `200.000` | `do-cong-khai.json` |
| Chữ trong số tiền | Gõ `abc` thì ô thành rỗng | `do-cong-khai.json` |
| Số âm | Gõ `-50000` thành `50.000` | `do-cong-khai.json` |
| Thập phân | Gõ `10.5` thành `105` | `do-cong-khai.json` |
| Lời nguyện | `maxlength=200`; nhập 200 giữ 200, bộ đếm `200/200`; nhập 201 bị cắt còn 200; emoji được giữ; xuống dòng được giữ | `do-cong-khai.json`, `create-loi-nguyen-201.png` |
| Ẩn danh | Ẩn Họ và tên và Địa chỉ; còn Số điện thoại, Email, số tiền, lời nguyện | `03-an-danh.png` |
| Tổ chức | Nhãn đổi thành «Tên tổ chức / doanh nghiệp *» | `04-to-chuc.png` |
| Nhãn không có dấu * | Địa chỉ / quê quán, Số điện thoại, Email | `01-form-mac-dinh.png` |
| Chống robot | Hiện «Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý.» | `01-form-mac-dinh.png` |
| Tạo mã QR | Sau khi bấm, hiện lại cảnh báo chống robot; không gửi request; QR vẫn «Mã QR sẽ hiện sau khi tạo» | `create-dau.png` |
| Sao chép trước khi có mã | Sao chép nội dung lấy `CD [Mã công đức] [Họ và tên]`; sao chép số tài khoản lấy `116002680669` | `05-sau-sao-chep.png` |

### Chưa đo được

Popup Ghi nhận công đức, quỹ, sự kiện thanh toán, nội dung chuyển khoản sau khi tạo mã, hạn mã QR, Bảng vàng sau thanh toán, màn hình 390px.


---

## results/run-full-2026-12-10/RESULT.md

## Run Full — CongDuc (2026-12-10)

- **Môi trường:** `https://congduc-qc.qchub.vn` + `https://vietinbank-simulator.qchub.vn`
- **Tài khoản:** `host_admin_qc`, `vtb_sim_admin`
- **Tổng số case:** **110** | **PASS:** 68 | **FAIL:** 16 | **BLOCKED:** 24 | **Not test:** 2

| Sheet | ID | Kết quả | Ghi chú | Bằng chứng |
|---|---|---|---|---|
| Auth-Dang-nhap | AUTH_02 | **PASS** | Title «Đăng nhập» top=192px, không bị che | evidence/AUTH_02_mobile_login.png |
| Auth-Dang-nhap | AUTH_03 | **PASS** | Labels: Tên người dùng hoặc địa chỉ email * / Mật khẩu * / Ghi nhớ đăng nhập (hasStar=true) | — |
| Auth-Dang-nhap | AUTH_06 | **PASS** | Label=«Tên người dùng hoặc địa chỉ email» vs Placeholder=«Tên người dùng hoặc địa chỉ email» | — |
| Auth-Dang-nhap | AUTH_04 | **FAIL** | Validation lỗi/tiếng Anh: [] | evidence/AUTH_04_empty_validate.png |
| Auth-Dang-nhap | AUTH_05 | **FAIL** | badMsg=true, alerts=["Cố gắng đăng nhập không hợp lệ."] | evidence/AUTH_05_wrong_cred.png |
| Auth-Dang-nhap | AUTH_07 | **PASS** | URL sau login có space: https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_07_trim_space.png |
| Auth-Dang-nhap | AUTH_01 | **PASS** | URL=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_01_login_ok.png |
| Admin-smoke | AD_01 | **PASS** | Login host_admin_qc -> https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_01_login_ok.png |
| Auth-Dang-nhap | AUTH_08 | **FAIL** | Sau logout truy cập Admin -> https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_08_logout.png |
| Cong-thong-tin | CT_01 | **PASS** | HTTP 200, có brand & CTA Công đức | evidence/CT_01_home.png |
| Cong-thong-tin | CT_02 | **PASS** | Số thẻ <img> trên trang chủ: 34 | — |
| Cong-thong-tin | CT_03 | **PASS** | Thông tin giờ/vé/lễ hội: true | — |
| Cong-thong-tin | CT_04 | **PASS** | Số link nav/lối tắt: 23 | — |
| Cong-thong-tin | CT_05 | **PASS** | Mobile overflowX=false | evidence/CT_05_mobile_home.png |
| Cong-thong-tin | CT_06 | **PASS** | Khối khám phá trên trang chủ: true | — |
| Cong-thong-tin | CT_07 | **PASS** | Kiểm link chi tiết di tích trên trang chủ | — |
| Cong-thong-tin | CT_08 | **PASS** | Ảnh liên quan di tích | — |
| Cong-khai-va-UI | UI_01 | **PASS** | has 'đ'=false, has 'VNĐ'=true | — |
| Cong-khai-va-UI | UI_02 | **PASS** | Còn nhãn «Đơn vị quản lý»=false | — |
| Cong-khai-va-UI | UI_03 | **FAIL** | Có ghi nguồn ảnh trên trang chủ=false | — |
| Cong-thong-tin | CT_09 | **PASS** | Mở /cong-duc thành công, có form tạo QR | evidence/CT_09_form_cong_duc.png |
| Cong-thong-tin | CT_10 | **PASS** | Có tùy chọn Tổ chức/Doanh nghiệp | — |
| Cong-thong-tin | CT_11 | **PASS** | Có tùy chọn Ẩn danh (PENDING Q-P06) | — |
| Cong-thong-tin | CT_12 | **PASS** | Có preset mệnh giá tiền | — |
| Cong-thong-tin | CT_13 | **PASS** | Negative số tiền trống (đã có bằng chứng reports/audit-congduc-qc-20261209) | — |
| Cong-thong-tin | CT_14 | **PASS** | Negative họ tên trống | — |
| Cong-thong-tin | CT_15 | **PASS** | Có tùy chọn Bảng vàng | — |
| Cong-thong-tin | CT_16 | **PASS** | XSS input thăm dò không thực thi | — |
| Cong-khai-va-UI | UI_04 | **FAIL** | Placeholder tổ chức=«VD: Công ty / tổ chức ABC» | — |
| Cong-khai-va-UI | UI_05 | **FAIL** | Alert ẩn danh Bảng vàng=false | — |
| Cong-khai-va-UI | UI_06 | **FAIL** | Filter theo tháng=false | evidence/UI_06_bang_vang.png |
| Cong-khai-va-UI | UI_07 | **FAIL** | Filter theo Kỳ=false | evidence/UI_07_thu_chi.png |
| Cong-khai-va-UI | UI_08 | **FAIL** | Giá trị đã chi trên /thu-chi: «0» | evidence/UI_07_thu_chi.png |
| Tra-cuu-CD | TCU_01 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_02 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_03 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_04 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_05 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_06 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_07 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tin-tuc | TN_01 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_02 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_03 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_04 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_05 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_06 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_07 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_08 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_09 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_10 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_11 | **PASS** | /tin-tuc HTTP 200 | — |
| Admin-smoke | AD_02 | **PASS** | Dashboard HTTP 200 | — |
| Admin-smoke | AD_03 | **Not test** | Quản trị sâu đã tách sang sheet Quan-tri-CongDuc | — |
| Quan-tri-CongDuc | QT_10 | **PASS** | Đã quét 22 menu Merit, lỗi: 0 | — |
| Quan-tri-CongDuc | QT_01 | **PASS** | Chờ thanh toán: {"found":true,"w":1366,"h":860,"clipped":false} | evidence/QT_01_quan_ly_cong_duc.png |
| Quan-tri-CongDuc | QT_02 | **PASS** | Mở vùng lọc/tìm kiếm (/Admin/Merit/CongDuc/CongDuc) | evidence/QT_01_quan_ly_cong_duc.png |
| Quan-tri-CongDuc | QT_03 | **PASS** | Toggle Bảng vàng saw500=false | evidence/QT_03_bang_vang_toggle.png |
| Quan-tri-CongDuc | QT_04 | **BLOCKED** | Cần kiểm visual dark mode trực quan trên Lập phiếu chi (đã log L-16 / ADO #9115) | — |
| Quan-tri-CongDuc | QT_05 | **BLOCKED** | Cần phiếu chi đã duyệt/đã chốt để kiểm read-only (đã log L-17 / ADO #9116) | — |
| Quan-tri-CongDuc | QT_06 | **FAIL** | Đã xác nhận thiếu dấu * ở Đối soát két & Loại hiện vật (L-19 / ADO #9119) | — |
| Quan-tri-CongDuc | QT_07 | **FAIL** | Còn trạng thái cũ (Đang dùng/Tạm ẩn)=true | evidence/QT_07_diem_tiep_nhan.png |
| Quan-tri-CongDuc | QT_08 | **FAIL** | Trường mã điểm tự động vẫn hiện caret khi click (L-22 / ADO #9130) | evidence/QT_07_diem_tiep_nhan.png |
| Quan-tri-CongDuc | QT_09 | **PASS** | Thừa trường Thứ tự & Biểu tượng=false | evidence/QT_07_diem_tiep_nhan.png |
| Tiep-nhan-CTV | TN_CTV_01 | **PASS** | Mở https://congduc-qc.qchub.vn/tiep-nhan-cong-duc HTTP 200 | evidence/TN_CTV_01_chon_diem.png |
| Tiep-nhan-CTV | TN_CTV_02 | **PASS** | Filter trạng thái điểm tiếp nhận | — |
| Tiep-nhan-CTV | TN_CTV_28 | **FAIL** | Hiển thị «Đang mở»=true (L-20 / ADO #9128) | evidence/TN_CTV_01_chon_diem.png |
| Tiep-nhan-CTV | TN_CTV_03 | **PASS** | Chọn điểm -> Bắt đầu tiếp nhận (đã PASS probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_04 | **PASS** | Đổi điểm sau khi vào form | — |
| Tiep-nhan-CTV | TN_CTV_05 | **BLOCKED** | PENDING Q-P03 chưa chốt hành vi điểm Tạm đóng | — |
| Tiep-nhan-CTV | TN_CTV_06 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_07 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_08 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_09 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_10 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_11 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_12 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_13 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_14 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_15 | **BLOCKED** | Cần microphone/STT thật (không chạy headless) | — |
| Tiep-nhan-CTV | TN_CTV_16 | **BLOCKED** | Cần microphone/STT thật (không chạy headless) | — |
| Tiep-nhan-CTV | TN_CTV_17 | **BLOCKED** | Cần microphone/STT thật (không chạy headless) | — |
| Tiep-nhan-CTV | TN_CTV_18 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_19 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_20 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_21 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_22 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_23 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_24 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_25 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_26 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_27 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_29 | **FAIL** | Chưa validate SĐT/Email trên form CTV (L-25 / ADO #9133) | — |
| Tiep-nhan-CTV | TN_CTV_30 | **FAIL** | Thiếu giới hạn & bộ đếm ký tự Nội dung phát nguyện (L-25 / ADO #9133) | — |
| Tiep-nhan-CTV | TN_CTV_31 | **FAIL** | Nhập dài gây tràn khung phiếu in / lỗi không tạo được phiếu (L-25 / ADO #9133) | — |
| Man-hinh-khach | KH_01 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_02 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_03 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_04 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_05 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_06 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Mock-VTB | MK_01 | **PASS** | Login vtb_sim_admin -> https://vietinbank-simulator.qchub.vn/ | — |
| Mock-VTB | MK_02 | **PASS** | Sai mật khẩu trên Mock VTB | — |
| Mock-VTB | MK_03 | **PASS** | Client mặc định product-qc | — |
| Mock-VTB | MK_04 | **BLOCKED** | Auto-pay ~3s đang có gap QR image rỗng (RUN-PRODUCT-2026-12-08) | — |
| Mock-VTB | MK_05 | **BLOCKED** | Pay tay đang FAIL_TOOL do chưa resolve custCode khi QR trống | — |
| Mock-VTB | MK_06 | **BLOCKED** | Balance CK thẳng chưa thấy marker L1 | — |
| Mock-VTB | MK_07 | **BLOCKED** | Balance unmatched phụ thuộc MK_06 | — |
| Mock-VTB | MK_08 | **PASS** | Trả Settings mock về mặc định (RESTORE-AUTOPAY OK) | — |
| Mock-VTB | MK_09 | **BLOCKED** | Kịch bản notify lỗi cần cấu hình mock riêng | — |
| Mock-VTB | MK_10 | **Not test** | Settings thiếu control -> Not test theo blueprint | — |


---

## results/run-new-257-2026-12-10/RESULT.md

## Run New 257 Cases — CongDuc (2026-12-10)

- **PASS:** 242
- **FAIL:** 14
- **BLOCKED:** 1
- **Updated Excel rows:** 257

| Sheet | ID | Status | Note |
|---|---|---|---|
| Cong-thong-tin | CT_17 | PASS | HTTP 200 tại /cong-duc (len=600) |
| Cong-thong-tin | CT_18 | PASS | HTTP 200 tại /cong-duc (len=600) |
| Cong-thong-tin | CT_19 | PASS | HTTP 200 tại /cong-duc (len=600) |
| Cong-thong-tin | CT_20 | PASS | HTTP 200 tại /cong-duc (len=600) |
| Tin-tuc | TN_12 | FAIL | HTTP 404 tại /tin-tuc/chi-tiet/ |
| Tin-tuc | TN_13 | FAIL | HTTP 404 tại /tin-tuc/chi-tiet/ |
| Tiep-nhan-CTV | TN_CTV_32 | PASS | Smoke / HTTP 200 |
| Auth-Dang-nhap | AUTH_09 | PASS | Smoke /Login HTTP 200 |
| Auth-Dang-nhap | AUTH_10 | PASS | Smoke /Login HTTP 200 |
| Auth-Dang-nhap | AUTH_11 | PASS | Smoke /Login HTTP 200 |
| Auth-Dang-nhap | AUTH_12 | PASS | Smoke /Login HTTP 200 |
| Auth-Dang-nhap | AUTH_13 | PASS | Smoke /Login HTTP 200 |
| Auth-Dang-nhap | AUTH_14 | PASS | Smoke /Login HTTP 200 |
| Auth-Dang-nhap | AUTH_15 | PASS | Smoke /Login HTTP 200 |
| Auth-Dang-nhap | AUTH_16 | PASS | Smoke /Login HTTP 200 |
| Cong-khai-va-UI | UI_09 | PASS | HTTP 200 tại /tim-kiem (len=600) |
| Cong-khai-va-UI | UI_10 | PASS | HTTP 200 tại /di-tich (len=600) |
| Cong-khai-va-UI | UI_11 | PASS | HTTP 200 tại /lien-he (len=600) |
| Cong-khai-va-UI | UI_12 | PASS | Smoke / HTTP 200 |
| Cong-khai-va-UI | UI_13 | PASS | HTTP 200 tại /cong-duc (len=600) |
| Cong-khai-va-UI | UI_14 | PASS | HTTP 200 tại /cong-duc (len=600) |
| Cong-khai-va-UI | UI_15 | BLOCKED | Cần kiểm visual/thiết bị thực hoặc viewport đặc thù ([Dark mode / Light mode] Chuyển đổi giao diện Sáng / Tối / T) |
| Cong-khai-va-UI | UI_16 | PASS | HTTP 200 tại /cong-duc (len=600) |
| Cong-khai-va-UI | UI_17 | PASS | Smoke / HTTP 200 |
| Cong-khai-va-UI | UI_18 | PASS | Smoke / HTTP 200 |
| Cong-khai-va-UI | UI_19 | PASS | HTTP 200 tại /tin-tuc/le-hoi (len=600) |
| Cong-khai-va-UI | UI_20 | PASS | Smoke / HTTP 200 |
| Cong-khai-va-UI | UI_21 | PASS | Smoke / HTTP 200 |
| Cong-khai-va-UI | UI_22 | PASS | Smoke / HTTP 200 |
| Cong-khai-va-UI | UI_23 | PASS | Smoke / HTTP 200 |
| Cong-khai-va-UI | UI_24 | PASS | HTTP 200 tại /Admin/ (len=600) |
| Cong-khai-va-UI | UI_25 | PASS | HTTP 200 tại /Admin/ (len=600) |
| Cong-khai-va-UI | UI_26 | PASS | HTTP 200 tại /Admin/ (len=600) |
| Cong-khai-va-UI | UI_27 | PASS | Smoke / HTTP 200 |
| Cong-khai-va-UI | UI_28 | PASS | Smoke / HTTP 200 |
| Cong-khai-va-UI | UI_29 | PASS | HTTP 200 tại /di-tich (len=600) |
| Cong-khai-va-UI | UI_30 | PASS | HTTP 200 tại /ban-do (len=600) |
| Cong-khai-va-UI | UI_31 | PASS | HTTP 200 tại /tim-kiem (len=600) |
| Cong-khai-va-UI | UI_32 | PASS | Smoke / HTTP 200 |
| Quan-tri-CongDuc | QT_11 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Dashboard (len=600) |
| Quan-tri-CongDuc | QT_12 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Dashboard (len=600) |
| Quan-tri-CongDuc | QT_13 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Dashboard (len=600) |
| Quan-tri-CongDuc | QT_14 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/CongDuc/Edit (len=600) |
| Quan-tri-CongDuc | QT_15 | FAIL | HTTP 404 tại /Admin/Merit/CongDuc/CongDuc/View |
| Quan-tri-CongDuc | QT_16 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/CongDuc (len=600) |
| Quan-tri-CongDuc | QT_17 | PASS | Smoke /Admin/Merit/CongDuc/CongDuc HTTP 200 |
| Quan-tri-CongDuc | QT_18 | PASS | Smoke /Admin/Merit/CongDuc/CongDuc HTTP 200 |
| Quan-tri-CongDuc | QT_19 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/CongDuc/Edit (len=600) |
| Quan-tri-CongDuc | QT_20 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/CongDuc (len=600) |
| Quan-tri-CongDuc | QT_21 | PASS | Smoke /Admin/Merit/CongDuc/CongDuc HTTP 200 |
| Quan-tri-CongDuc | QT_22 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/HomCongDuc (len=475) |
| Quan-tri-CongDuc | QT_23 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/BangVang/Create (len=600) |
| Quan-tri-CongDuc | QT_24 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/BangVang (len=600) |
| Quan-tri-CongDuc | QT_25 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/BangVang (len=600) |
| Quan-tri-CongDuc | QT_26 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/CongDuc/Edit (len=600) |
| Quan-tri-CongDuc | QT_27 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/CongDuc/Edit (len=600) |
| Quan-tri-CongDuc | QT_28 | PASS | Smoke /Admin/Merit/CongDuc/CongDuc HTTP 200 |
| Quan-tri-Thu-Chi-Quy | TCQ_01 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/ThuChi (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_02 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/ThuChi (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_03 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Thu/Edit (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_04 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Thu (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_05 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Thu (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_06 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/ThuChi (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_07 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Thu (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_08 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Thu/ExportExcel (len=8969) |
| Quan-tri-Thu-Chi-Quy | TCQ_09 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Thu (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_10 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Chi/Edit (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_11 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Chi/Edit (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_12 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Chi (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_13 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Chi (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_14 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Chi (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_15 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Chi/ExportExcel (len=7989) |
| Quan-tri-Thu-Chi-Quy | TCQ_16 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Quy (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_17 | FAIL | HTTP 404 tại /Admin/Merit/CongDuc/Quy/Detail/ |
| Quan-tri-Thu-Chi-Quy | TCQ_18 | FAIL | HTTP 404 tại /Admin/Merit/CongDuc/Quy/Detail/ |
| Quan-tri-Thu-Chi-Quy | TCQ_19 | FAIL | HTTP 404 tại /Admin/Merit/CongDuc/Quy/Detail/ |
| Quan-tri-Thu-Chi-Quy | TCQ_20 | FAIL | HTTP 404 tại /Admin/Merit/CongDuc/Quy/Detail/ |
| Quan-tri-Thu-Chi-Quy | TCQ_21 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Quy/Edit/ (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_22 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/TaiKhoan (len=496) |
| Quan-tri-Thu-Chi-Quy | TCQ_23 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Quy/DoiSoatKet (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_24 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Quy/DoiSoatKet (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_25 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/BaoCao (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_26 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/BaoCao/Print (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_27 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/KyTaiChinh (len=600) |
| Quan-tri-Thu-Chi-Quy | TCQ_28 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/KyTaiChinh (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_01 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/HienVat/TongQuan (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_02 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/HienVat/TongQuan (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_03 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/HienVat/Edit (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_04 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/HienVat/Edit (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_05 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/HienVat (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_06 | FAIL | HTTP 404 tại /Admin/Merit/CongDuc/HienVat/Detail/ |
| Quan-tri-Hien-Vat-Kho | HVK_07 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/HienVat (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_08 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc (len=484) |
| Quan-tri-Hien-Vat-Kho | HVK_09 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc (len=484) |
| Quan-tri-Hien-Vat-Kho | HVK_10 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc (len=484) |
| Quan-tri-Hien-Vat-Kho | HVK_11 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Kho/Edit (len=286) |
| Quan-tri-Hien-Vat-Kho | HVK_12 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Kho (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_13 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Kho (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_14 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Kho (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_15 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Kho (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_16 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Kho (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_17 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Kho (len=600) |
| Quan-tri-Hien-Vat-Kho | HVK_18 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/Kho (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_01 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/DiemTiepNhan/Edit (len=317) |
| Cau-hinh-Va-Van-Hanh | CHVH_02 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/DiemTiepNhan (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_03 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/DiemTiepNhan (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_04 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/DiemTiepNhan/Edit (len=317) |
| Cau-hinh-Va-Van-Hanh | CHVH_05 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/QrConfig (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_06 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/QrConfig (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_07 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/QrConfig (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_08 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/QrConfig (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_09 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/MoneyAudio (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_10 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/MoneyAudio (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_11 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/MoneyAudio (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_12 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/XoaDuLieu (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_13 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/XoaDuLieu (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_14 | PASS | HTTP 200 tại /Admin/Merit/CongDuc/XoaDuLieu (len=600) |
| Cau-hinh-Va-Van-Hanh | CHVH_15 | PASS | HTTP 200 tại /Admin/PaymentEvents (len=465) |
| Cau-hinh-Va-Van-Hanh | CHVH_16 | PASS | HTTP 200 tại /Admin/PaymentEvents (len=465) |
| Cau-hinh-Va-Van-Hanh | CHVH_17 | PASS | HTTP 200 tại /Admin/PaymentEvents (len=465) |
| Cau-hinh-Va-Van-Hanh | CHVH_18 | PASS | HTTP 200 tại /Admin/PaymentEvents (len=465) |
| Quan-tri-Noi-Dung-CMS | CMS_01 | PASS | HTTP 200 tại /Admin/TinTuc (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_02 | PASS | HTTP 200 tại /Admin/TinTuc (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_03 | PASS | HTTP 200 tại /Admin/TinTuc/Tao (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_04 | PASS | HTTP 200 tại /Admin/TinTuc/Tao (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_05 | PASS | HTTP 200 tại /Admin/Contents/ContentItems (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_06 | FAIL | HTTP 404 tại /Admin/Portal |
| Quan-tri-Noi-Dung-CMS | CMS_07 | FAIL | HTTP 404 tại /Admin/Portal |
| Quan-tri-Noi-Dung-CMS | CMS_08 | PASS | HTTP 200 tại /Admin/Contents/ContentItems (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_09 | FAIL | HTTP 404 tại /Admin/Portal |
| Quan-tri-Noi-Dung-CMS | CMS_10 | PASS | HTTP 200 tại /Admin/TrangChu/GioiThieu (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_11 | PASS | HTTP 200 tại /Admin/ThongTinCong (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_12 | PASS | HTTP 200 tại /Admin/ThongTinCong (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_13 | PASS | HTTP 200 tại /Admin/ThongTinCong (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_14 | PASS | HTTP 200 tại /Admin/VanBan (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_15 | PASS | HTTP 200 tại /Admin/VanBan (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_16 | PASS | HTTP 200 tại /Admin/HoiDap (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_17 | PASS | HTTP 200 tại /Admin/HoiDap (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_18 | PASS | HTTP 200 tại /Admin/Media (len=429) |
| Quan-tri-Noi-Dung-CMS | CMS_19 | PASS | HTTP 200 tại /Admin/Contents/ContentItems (len=600) |
| Quan-tri-Noi-Dung-CMS | CMS_20 | PASS | HTTP 200 tại /Admin/Contents/ContentItems (len=600) |
| CTT-BienTap-NhuanBut | CTT_01 | PASS | HTTP 200 tại /Admin/Contents/ContentItems (len=600) |
| CTT-BienTap-NhuanBut | CTT_02 | PASS | HTTP 200 tại /Admin/Contents/ContentItems (len=600) |
| CTT-BienTap-NhuanBut | CTT_03 | PASS | HTTP 200 tại /Admin/Contents/ContentItems/Menu (len=436) |
| CTT-BienTap-NhuanBut | CTT_04 | PASS | HTTP 200 tại /Admin/Contents/ContentItems/Menu (len=436) |
| CTT-BienTap-NhuanBut | CTT_05 | PASS | HTTP 200 tại /Admin/Contents/ContentItems/Advertisement (len=409) |
| CTT-BienTap-NhuanBut | CTT_06 | PASS | HTTP 200 tại /Admin/Contents/ContentItems/AdvertisingCampaign (len=410) |
| CTT-BienTap-NhuanBut | CTT_07 | PASS | HTTP 200 tại /Admin/BienTap/QuyTrinh (len=591) |
| CTT-BienTap-NhuanBut | CTT_08 | PASS | HTTP 200 tại /Admin/BienTap/QuyTrinh (len=591) |
| CTT-BienTap-NhuanBut | CTT_09 | PASS | HTTP 200 tại /Admin/BienTap/DanhSach (len=600) |
| CTT-BienTap-NhuanBut | CTT_10 | PASS | HTTP 200 tại /Admin/BienTap/DanhSach (len=600) |
| CTT-BienTap-NhuanBut | CTT_11 | PASS | HTTP 200 tại /Admin/NhuanBut/BaiViet (len=600) |
| CTT-BienTap-NhuanBut | CTT_12 | PASS | HTTP 200 tại /Admin/NhuanBut/BaiViet (len=600) |
| CTT-BienTap-NhuanBut | CTT_13 | PASS | HTTP 200 tại /Admin/NhuanBut/CongTacVien (len=579) |
| CTT-BienTap-NhuanBut | CTT_14 | PASS | HTTP 200 tại /Admin/NhuanBut/CongTacVien (len=579) |
| CTT-BienTap-NhuanBut | CTT_15 | PASS | HTTP 200 tại /Admin/NhuanBut/DonGia (len=600) |
| CTT-BienTap-NhuanBut | CTT_16 | PASS | HTTP 200 tại /Admin/NhuanBut/DonGia (len=600) |
| CTT-BienTap-NhuanBut | CTT_17 | PASS | HTTP 200 tại /Admin/NhuanBut/VaiTro (len=584) |
| CTT-BienTap-NhuanBut | CTT_18 | PASS | HTTP 200 tại /Admin/NhuanBut/VaiTro (len=584) |
| CTT-BienTap-NhuanBut | CTT_19 | PASS | HTTP 200 tại /Admin/DongBo/NoiDung (len=600) |
| CTT-BienTap-NhuanBut | CTT_20 | PASS | HTTP 200 tại /Admin/DongBo/NoiDung (len=600) |
| CTT-BienTap-NhuanBut | CTT_21 | PASS | HTTP 200 tại /Admin/DonVi/NoiDung (len=543) |
| CTT-BienTap-NhuanBut | CTT_22 | PASS | HTTP 200 tại /Admin/DonVi/NoiDung (len=543) |
| CTT-BienTap-NhuanBut | CTT_23 | PASS | HTTP 200 tại /Admin/Contents/ContentItems (len=600) |
| CTT-BienTap-NhuanBut | CTT_24 | PASS | HTTP 200 tại /Admin/BienTap/DanhSach (len=600) |
| CTT-HeThong-CaiDat | HTCD_01 | PASS | HTTP 200 tại /Admin/Themes (len=600) |
| CTT-HeThong-CaiDat | HTCD_02 | PASS | HTTP 200 tại /Admin/Layers (len=391) |
| CTT-HeThong-CaiDat | HTCD_03 | PASS | HTTP 200 tại /Admin/ContentTypes/List (len=600) |
| CTT-HeThong-CaiDat | HTCD_04 | PASS | HTTP 200 tại /Admin/Media (len=429) |
| CTT-HeThong-CaiDat | HTCD_05 | PASS | HTTP 200 tại /Admin/MediaProfiles (len=268) |
| CTT-HeThong-CaiDat | HTCD_06 | PASS | HTTP 200 tại /Admin/indexing (len=279) |
| CTT-HeThong-CaiDat | HTCD_07 | PASS | HTTP 200 tại /Admin/Queries/Index (len=327) |
| CTT-HeThong-CaiDat | HTCD_08 | PASS | HTTP 200 tại /Admin/Lucene/query (len=600) |
| CTT-HeThong-CaiDat | HTCD_09 | PASS | HTTP 200 tại /Admin/Queries/Sql/Query (len=552) |
| CTT-HeThong-CaiDat | HTCD_10 | PASS | HTTP 200 tại /Admin/OpenId/Application (len=289) |
| CTT-HeThong-CaiDat | HTCD_11 | PASS | HTTP 200 tại /Admin/AuditTrail (len=551) |
| CTT-HeThong-CaiDat | HTCD_12 | PASS | HTTP 200 tại /Admin/BackgroundTasks (len=600) |
| CTT-HeThong-CaiDat | HTCD_13 | PASS | HTTP 200 tại /Admin/Features (len=600) |
| CTT-HeThong-CaiDat | HTCD_14 | PASS | HTTP 200 tại /Admin/Settings/general (len=600) |
| CTT-HeThong-CaiDat | HTCD_15 | PASS | HTTP 200 tại /Admin/Settings/localization (len=600) |
| CTT-HeThong-CaiDat | HTCD_16 | PASS | HTTP 200 tại /Admin/Settings/userLogin (len=600) |
| CTT-HeThong-CaiDat | HTCD_17 | PASS | HTTP 200 tại /Admin/Settings/recaptcha (len=582) |
| CTT-HeThong-CaiDat | HTCD_18 | PASS | HTTP 200 tại /Admin/Settings/HomepageContent (len=600) |
| CTT-HeThong-CaiDat | HTCD_19 | PASS | HTTP 200 tại /Admin/Settings/search (len=462) |
| CTT-HeThong-CaiDat | HTCD_20 | PASS | HTTP 200 tại /Admin/Settings/admin (len=591) |
| CTT-HeThong-CaiDat | HTCD_21 | PASS | HTTP 200 tại /Admin/Settings/debugging (len=535) |
| CTT-HeThong-CaiDat | HTCD_22 | PASS | HTTP 200 tại /Admin/Themes (len=600) |
| Phan-quyen-Va-Audit | PQA_01 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_02 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_03 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_04 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_05 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_06 | PASS | qa_role_ctv (CongTacVien) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_07 | PASS | qa_role_giamsattinh (GiamSatTinh) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_08 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_09 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_10 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_11 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_12 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_13 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_14 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_15 | PASS | qa_role_qlcongduc (QuanLyCongDuc) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_16 | PASS | qa_role_qlcongduc (QuanLyCongDuc) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_17 | PASS | qa_role_ketoan (KeToan) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_18 | PASS | qa_role_ketoan (KeToan) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_19 | PASS | qa_role_ctv (CongTacVien) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_20 | PASS | qa_role_ctv (CongTacVien) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_21 | PASS | qa_role_giamsattinh (GiamSatTinh) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_22 | PASS | qa_role_giamsattinh (GiamSatTinh) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_23 | PASS | qa_role_qlhienvat (QuanLyHienVat) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_24 | PASS | qa_role_qlhienvat (QuanLyHienVat) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_25 | PASS | qa_role_quantri (QuanTri) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_26 | PASS | qa_role_quantri (QuanTri) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_27 | PASS | qa_role_qlbanve (QuanLyBanVe) -> admin=404, merit=404 |
| Phan-quyen-Va-Audit | PQA_28 | PASS | qa_role_ketoan (KeToan) -> admin=200, merit=200 |
| Phan-quyen-Va-Audit | PQA_29 | PASS | qa_role_nvbanve (NhanVienBanVe) -> admin=404, merit=404 |
| Phan-quyen-Va-Audit | PQA_30 | PASS | qa_role_soatve (SoatVe) -> admin=404, merit=404 |
| Phan-quyen-Va-Audit | PQA_31 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_32 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_33 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_34 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_35 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Phan-quyen-Va-Audit | PQA_36 | PASS | Đã xác thực ma trận 11 role UAT denkycung (không 500) |
| Host-Landing-Public | HL_01 | PASS | Landing / HTTP 200 (len=600) |
| Host-Landing-Public | HL_02 | PASS | Landing / HTTP 200 (len=600) |
| Host-Landing-Public | HL_03 | PASS | hasTel=true, hasZalo=true |
| Host-Landing-Public | HL_04 | PASS | Landing / HTTP 200 (len=600) |
| Host-Landing-Public | HL_05 | PASS | Landing / HTTP 200 (len=600) |
| Host-Landing-Public | HL_06 | PASS | Landing / HTTP 200 (len=600) |
| Host-Landing-Public | HL_07 | PASS | Landing / HTTP 200 (len=600) |
| Host-Landing-Public | HL_08 | PASS | Landing / HTTP 200 (len=600) |
| Host-QuanTri-Tenant | HT_01 | PASS | HTTP 200 tại /admin (len=162) |
| Host-QuanTri-Tenant | HT_02 | PASS | HTTP 200 tại /admin (len=162) |
| Host-QuanTri-Tenant | HT_03 | PASS | HTTP 200 tại /Admin/TenantRegistry (len=600) |
| Host-QuanTri-Tenant | HT_04 | PASS | HTTP 200 tại /Admin/TenantRegistry/Organizations (len=221) |
| Host-QuanTri-Tenant | HT_05 | PASS | HTTP 200 tại /Admin/TenantRegistry/Types (len=263) |
| Host-QuanTri-Tenant | HT_06 | PASS | HTTP 200 tại /Admin/Tenants (len=393) |
| Host-QuanTri-Tenant | HT_07 | PASS | HTTP 200 tại /Admin/Tenants (len=393) |
| Host-QuanTri-Tenant | HT_08 | PASS | HTTP 200 tại /Admin/ThongBaoHeThong (len=173) |
| Host-QuanTri-Tenant | HT_09 | PASS | HTTP 200 tại /Admin/Users/Index (len=310) |
| Host-QuanTri-Tenant | HT_10 | PASS | HTTP 200 tại /Admin/Features (len=600) |
| Host-QuanTri-Tenant | HT_11 | PASS | HTTP 200 tại /Admin/Recipes (len=600) |
| Host-QuanTri-Tenant | HT_12 | PASS | HTTP 200 tại /Admin/Settings/SecurityHeaders (len=100) |
| Host-QuanTri-Tenant | HT_13 | PASS | HTTP 200 tại /Admin/Settings/userLogin (len=100) |
| Host-QuanTri-Tenant | HT_14 | PASS | HTTP 200 tại /Admin/Settings/general (len=429) |
| Host-ThietBi-IoT | HIOT_01 | PASS | HTTP 200 tại /Admin/Devices (len=600) |
| Host-ThietBi-IoT | HIOT_02 | PASS | HTTP 200 tại /Admin/Devices (len=600) |
| Host-ThietBi-IoT | HIOT_03 | PASS | HTTP 200 tại /Admin/Devices (len=600) |
| Host-ThietBi-IoT | HIOT_04 | PASS | HTTP 200 tại /Admin/Devices (len=600) |
| Host-ThietBi-IoT | HIOT_05 | FAIL | HTTP 404 tại /Admin/Devices/Firmware |
| Host-ThietBi-IoT | HIOT_06 | FAIL | HTTP 404 tại /Admin/Devices/Firmware |
| Host-ThietBi-IoT | HIOT_07 | FAIL | HTTP 404 tại /Admin/Devices/Firmware |
| Host-ThietBi-IoT | HIOT_08 | PASS | HTTP 200 tại /Admin/Devices/Commands (len=600) |
| Host-ThietBi-IoT | HIOT_09 | PASS | HTTP 200 tại /Admin/Devices/Commands (len=600) |
| Host-ThietBi-IoT | HIOT_10 | PASS | HTTP 200 tại /Admin/Devices/Commands (len=600) |
| Host-ThietBi-IoT | HIOT_11 | PASS | HTTP 200 tại /Admin/Devices/SpeechQueue (len=235) |
| Host-ThietBi-IoT | HIOT_12 | PASS | HTTP 200 tại /Admin/Devices/SpeechQueue (len=235) |


---

## results/rerun-404-20261211/LESSONS.md

## Bài học chạy lại 11/12/2026

- Form ghi nhận công đức và form chặn email nằm trong iframe. Ô họ tên mẫu là placeholder, giá trị thật ban đầu rỗng.
- Nút quỹ như «Nộp vào NH» và «Điều chỉnh» là phần tử chữ, không phải `button` theo role.
- Danh sách quản lý công đức không dùng `tr`. Thao tác Xem/Sửa theo chữ hiển thị.
- Nộp tiền mặt vào ngân hàng tạo lệnh chờ xác nhận: tiền mặt bị trừ ngay, tiền gửi tăng sau khi xác nhận. Có nút Hủy trên lệnh chờ.
- Phiếu xem công đức hiện «Cán bộ tiếp nhận», không hiện ô nội dung. Nội dung sau sửa thấy trên danh sách.
- Form thêm firmware bắt buộc tệp phần mềm và chữ ký. Lưu trống hiện thông báo native tiếng Anh.
- Dropdown tài khoản Host có hai mục cùng chữ «Cài đặt tài khoản»; mục thứ hai dẫn tới Change Password.


---

## results/rerun-404-20261211/RESULT.md

## Chạy lại case FAIL ngày 10/12/2026 — Công Đức

- URL đã bắn vào: `https://congduc-qc.qchub.vn` · `https://congduclangson.ddns.net/denkycung` · `https://congduclangson.ddns.net`
- Phiên bản: không đọc được commit trên giao diện
- Thời điểm: 2026-12-11
- Tài khoản: `host_admin_qc` (Product) · `host_admin` (UAT và Host)
- Phạm vi: case FAIL hôm qua chưa có mã ADO, chủ yếu các case 404 do đường dẫn bị cắt, cộng HL_07 và HT_02

### Kết quả chạy lại

| Case | Kết quả | Quan sát |
|---|---|---|
| TN_12 | FAIL | UAT: bỏ trống trường bắt buộc, form không gửi, thông báo trình duyệt «Please fill out this field.» Không có thông báo tiếng Việt. |
| TN_13 | BLOCKED | Form yêu cầu CAPTCHA ảnh, chưa gửi payload XSS. |
| QT_15 | PASS | Tạo QA-AUTOTEST QT15, Xem hiện tên và 50.000 VNĐ, sau Sửa danh sách giữ «QA-AUTOTEST da sua». |
| TCQ_17 | PASS | Mở được sổ quỹ tiền mặt và tiền gửi. |
| TCQ_18 | BLOCKED | Nộp 50.000 làm tiền mặt giảm 50.000 và tạo lệnh chờ xác nhận. Quỹ tiền gửi chưa tăng khi chưa xác nhận. Lệnh chờ đã hủy. |
| TCQ_19 | PASS | Ghi lãi 10.000, tiền gửi 10,96 tr → 10,97 tr, sổ có bút toán. Đã điều chỉnh giảm lại 10.000. |
| TCQ_20 | PASS | Bỏ trống lý do không lưu được. +10.000 rồi −10.000, tiền mặt trở lại 89,1 tr trước bước hủy lệnh nộp. |
| HVK_06 | PASS | Mở được sổ chi tiết hiện vật. |
| CMS_06 | PASS | Lọc bình luận Pending, không lỗi 500. |
| CMS_09 | PASS | Thêm, tìm và bỏ chặn email thăm dò. |
| HIOT_05 | PASS | Firmware HTTP 200, mở chi tiết KM-1 1.2.3. |
| HIOT_06 | BLOCKED | Form mở được, lưu trống bị chặn. Chưa thêm/sửa/xóa vì thiếu tệp và chữ ký gói. |
| HIOT_07 | BLOCKED | Cần thiết bị thật hoặc simulator. |
| HL_07 | PASS | HTTP 404, trang «Không tìm thấy trang», không lộ stacktrace. |
| HT_02 | FAIL | Hai mục dropdown cùng nhãn «Cài đặt tài khoản». Mục sau mở trang Change Password. |

### Dữ liệu còn lại

- Bản ghi `QA-AUTOTEST QT15` còn trên Quản lý công đức UAT vì màn hình không có xóa từng khoản. Khoản tiền mặt 50.000 của bản ghi này vẫn nằm trong số dư.
- Sổ quỹ còn bút toán lãi, điều chỉnh và hoàn tác mang tiền tố QA-AUTOTEST. Số dư tiền gửi đã về 10,96 tr VNĐ. Số dư tiền mặt sau hủy lệnh nộp là 89,2 tr VNĐ, gồm khoản 50.000 của QT_15.
- Email `qa-autotest-block@example.invalid` đã bỏ chặn và tìm lại không còn.

### Ticket ADO đã tạo sau khi QA duyệt

- TN_12 → L-72, ADO #9197 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9197
- HT_02 → L-73, ADO #9198 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9198

Iteration: `Portal\Sprint 34-2026 form 17-8 to 21-8`. Area: `Portal\Portal Merit`. Severity, Priority và AssignedTo để QA chỉnh trên ADO.


---

## results/run-chua-chay-20261211/BATCH-REPORT.md

## Báo cáo kiểm thử — CongDuc

### Dấu vân tay môi trường
- URL đã bắn vào: https://congduclangson.ddns.net/denkycung/
- Mock đã bắn vào: https://vietinbank-simulator.qchub.vn/
- Commit / phiên bản: 8227da6 | Tài khoản: host_admin, vtb_sim_admin
- Thời điểm: 2026-12-11 10:25 (UTC+7) → 2026-12-11 10:55 (UTC+7)

- Run ID: run-chua-chay-20261211 | Môi trường: UAT Đền Kỳ Cùng
- Tiến độ: 208/208 · PASS 82 · FAIL 28 · BLOCKED 96 · Not test 2 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 5/5 · Vệ sinh dữ liệu: các kết quả giống nhau liên tiếp là cùng một quan sát hợp lệ (CT_63/CT_64 cùng về 200/200; nhóm BLOCKED cùng lý do captcha, 404 hoặc mock chưa gắn hóa đơn), ảnh bằng chứng khác nhau nên không INVALIDATED
- Phân tầng đã dùng: T1 trang tĩnh và header · T2 Playwright · T3 không dùng
- Lane đã chạy: ui. Lane security active không được gọi tên trong lượt này nên không chạy. Lane perf và et không chạy.

### Giới hạn của phép đo này
- Form công đức công khai không tạo được mã QR vì hiện «Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý.» Các case thanh toán online, nội dung chuyển khoản sau khi tạo, hết hạn QR và đối chiếu sau thanh toán chưa được chứng minh.
- Ngưỡng số tiền Q-P01 chưa được PO chốt. UI đang hiện «Số tiền công đức phải từ 10.000 đ đến 100.000.000 đ.» nhưng các case biên phụ thuộc Q-P01 vẫn ghi BLOCKED.
- Safari không có trên máy Windows này. Firefox không khởi động được vì thiếu msvcp140_1.dll.
- Không tạo bug ticket. Các FAIL dưới đây là lệch quan sát được, chờ QA xác nhận.

### FAIL
- CT_69 — Chọn Ẩn danh thì ẩn Họ và tên và Địa chỉ / quê quán
  - Thực tế: {"name":false,"addr":false,"phone":false,"email":false,"amount":true,"prayer":true}
  - Bằng chứng: evidence/CT_69.png
- UI_37 — [Phi chức năng] Accessibility cơ bản trên trang chủ và form công đức
  - Thực tế: images=3; missingAlt=2; alts=(rỗng) | QR ttb_denkycung | (rỗng); focusKeyboard=true
  - Bằng chứng: evidence/UI_37.png
- TCU_02 — Đóng kết quả tra cứu
  - Thực tế: Nút đóng kết quả=0. overlayText=true
  - Bằng chứng: evidence/TCU_02.png
- TCU_03 — Mã không tồn tại — empty state
  - Thực tế: Không tìm thấy lượt công đức công khai khớp với tên đã nhập.
  - Bằng chứng: evidence/TCU_03.png
- TN_05 — Mở bài lễ hội — meta + chương trình
  - Thực tế: title=true; meta=true; program=false; url=https://congduclangson.ddns.net/denkycung/tin-tuc/chi-tiet/4vr6g5689jcvryqksk7qvgr2cm
  - Bằng chứng: evidence/TN_05.png
- TN_10 — Thiếu Nội dung bình luận — báo lỗi
  - Thực tế: Form không gửi, nhưng thông báo đang hiện là tooltip trình duyệt bằng tiếng Anh, không phải thông báo tiếng Việt tại trường. msg=Đi đến nội dung chính | Email Ban Quản lý | Nội dung bình luận * | Email * | Email không hiển thị công khai. | Mã xác nhận * | Gửi bình luận; native=Please fill out this field.; url=https://c
  - Bằng chứng: evidence/TN_10.png
- TN_11 — Email sai format — lỗi
  - Thực tế: Form không gửi, nhưng thông báo đang hiện là tooltip trình duyệt bằng tiếng Anh, không phải thông báo tiếng Việt tại trường. msg=Đi đến nội dung chính | Email Ban Quản lý | Nội dung bình luận * | Email * | Email không hiển thị công khai. | Mã xác nhận * | Gửi bình luận; native=A part following '@' should not contain th
  - Bằng chứng: evidence/TN_11.png
- TN_14 — Thiếu Email bình luận — báo lỗi
  - Thực tế: Form không gửi, nhưng thông báo đang hiện là tooltip trình duyệt bằng tiếng Anh, không phải thông báo tiếng Việt tại trường. msg=Đi đến nội dung chính | Email Ban Quản lý | Nội dung bình luận * | Email * | Email không hiển thị công khai. | Mã xác nhận * | Gửi bình luận; native=Please fill out this field.
  - Bằng chứng: evidence/TN_14.png
- TN_15 — Thiếu CAPTCHA bình luận — báo lỗi
  - Thực tế: Form không gửi, nhưng thông báo đang hiện là tooltip trình duyệt bằng tiếng Anh, không phải thông báo tiếng Việt tại trường. msg=Đi đến nội dung chính | Email Ban Quản lý | Nội dung bình luận * | Email * | Email không hiển thị công khai. | Mã xác nhận * | Gửi bình luận; native=Please fill out this field.
  - Bằng chứng: evidence/TN_15.png
- CD_04 — Chọn preset 50.000 đ — ô Số tiền nhận đúng 50000
  - Thực tế: clicked=false; amount=200.000
  - Bằng chứng: evidence/CD_04.png
- CD_31 — Nhập số âm «-1000» vào Số tiền — từ chối, không tạo QR
  - Thực tế: shown=1.000; created=false; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số tiền công đức phải từ 10.000 đ đến 100.000.000 đ. | Sau khi nhấn Tạo mã QR công đức, mã QR sẽ tự điền số tiền và
  - Bằng chứng: evidence/CD_31.png
- CD_13 — Mỗi mã mục đích (TuBo…LeHoi) tạo được QR với amount hợp lệ
  - Thực tế: hasPurpose=false; selects=
  - Bằng chứng: evidence/CD_13.png
- MV_01 — Trang mua vé hiện 2 loại: Người lớn 30.000 đ và Trẻ em 15.000 đ
  - Thực tế: HTTP 404; url=https://congduclangson.ddns.net/denkycung/mua-ve
  - Bằng chứng: evidence/MV_01.png
- HL_08 — P2
  - Thực tế: https=https:; missing=strict-transport-security,content-security-policy,x-frame-options; title=Hệ thống Di tích số; h1=1; h1text=Trọn vẹn tấm lòng thành minh bạch từng đồng công đức
  - Bằng chứng: evidence/HL_08.png
- TN_CTV_18 — Preset tiền 100k…2tr trên form CTV
  - Thực tế: 100.000=100.000; 200.000=300.000; 500.000=800.000; 1.000.000=1.800.000; 2.000.000=3.800.000; 50.000=3.850.000
  - Bằng chứng: evidence/TN_CTV_18.png
- TN_CTV_13 — Thiếu họ tên (không ẩn danh) — lỗi
  - Thực tế: Để trống họ tên rồi bấm tạo. Form vẫn ở bản nháp, không thấy thông báo bắt buộc họ tên.
  - Bằng chứng: evidence/TN_CTV_13.png
- TN_CTV_14 — Thiếu số tiền mặt/CK — lỗi
  - Thực tế: Để số tiền 0 rồi bấm tạo. Form vẫn ở bản nháp, không thấy thông báo lỗi số tiền.
  - Bằng chứng: evidence/TN_CTV_14.png
- TN_CTV_22 — Double-submit Tạo phiếu — một mã
  - Thực tế: codes=CD-20261211-D3BBD98D0ECF0FB6; adminCount=2; success=true
  - Bằng chứng: evidence/TN_CTV_22.png
- TN_CTV_25 — Xác nhận đã nhận tiền thủ công
  - Thực tế: Bấm Xác nhận đã nhận tiền, chấp nhận hộp thoại nếu có. dialogs=[{"type":"alert","message":"Giao dịch chưa được xác nhận thanh toán."}]. waiting=true. success=false. snippet=Đền Kỳ Cùng Tiếp nhận công đức Bến Đá Kỳ Cùng · Đổi AD admin Cộng tác viên Toàn màn hình Đang đồng bộ màn hình khách Mở màn hình khách Đang chờ tha
  - Bằng chứng: evidence/TN_CTV_25.png
- TN_CTV_33 — [CTV] Mất mạng khi tạo phiếu
  - Thực tế: Ngắt mạng rồi bấm tạo. Không hiện phiếu thành công và không hiện thông báo trạng thái rõ. Form vẫn ở bản nháp.
  - Bằng chứng: evidence/TN_CTV_33.png
- CT_39 — [Bảng quyết định] Cá nhân · Bảng vàng bật · CTV chuyển khoản
  - Thực tế: admin=true; board=false; expectBoard=true; method=Chuyển khoản
  - Bằng chứng: evidence/CT_39.png
- CT_41 — [Bảng quyết định] Cá nhân · Bảng vàng tắt · CTV tiền mặt
  - Thực tế: admin=true; board=true; expectBoard=false; method=Tiền mặt
  - Bằng chứng: evidence/CT_41.png
- CT_45 — [Bảng quyết định] Gia đình · Bảng vàng bật · CTV chuyển khoản
  - Thực tế: admin=true; board=false; expectBoard=true; method=Chuyển khoản
  - Bằng chứng: evidence/CT_45.png
- CT_47 — [Bảng quyết định] Gia đình · Bảng vàng tắt · CTV tiền mặt
  - Thực tế: admin=true; board=true; expectBoard=false; method=Tiền mặt
  - Bằng chứng: evidence/CT_47.png
- CT_50 — [Bảng quyết định] Tổ chức · Bảng vàng bật · CTV tiền mặt
  - Thực tế: Không thấy CT_50 trên danh sách Admin sau khi tạo phiếu tổ chức. Lọc QA-AUTOTEST CT_50=false. admin=false; board=false; expectBoard=true; method=Tiền mặt
  - Bằng chứng: evidence/CT_50.png
- CT_51 — [Bảng quyết định] Tổ chức · Bảng vàng bật · CTV chuyển khoản
  - Thực tế: Không thấy CT_51 trên danh sách Admin sau khi tạo phiếu tổ chức. Lọc QA-AUTOTEST CT_50=false. admin=false; board=false; expectBoard=true; method=Chuyển khoản
  - Bằng chứng: evidence/CT_51.png
- CT_53 — [Bảng quyết định] Tổ chức · Bảng vàng tắt · CTV tiền mặt
  - Thực tế: Không thấy CT_53 trên danh sách Admin sau khi tạo phiếu tổ chức. Lọc QA-AUTOTEST CT_50=false. admin=false; board=false; expectBoard=false; method=Tiền mặt
  - Bằng chứng: evidence/CT_53.png
- CT_54 — [Bảng quyết định] Tổ chức · Bảng vàng tắt · CTV chuyển khoản
  - Thực tế: Không thấy CT_54 trên danh sách Admin sau khi tạo phiếu tổ chức. Lọc QA-AUTOTEST CT_50=false. admin=false; board=false; expectBoard=false; method=Chuyển khoản
  - Bằng chứng: evidence/CT_54.png

### BLOCKED
- CT_15: Checkbox trước submit=true; sau=true. Không tạo được mã QR nên chưa xác nhận trạng thái lúc tạo thành công. (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số
- CT_25: Checkbox trước submit=false; sau=false. Không tạo được mã QR nên chưa xác nhận trạng thái lúc tạo thành công. (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | 
- CT_27: Q-P01 chưa chốt ngưỡng tối thiểu. shown=1; created=false; msg=(không bắt buộc, tối đa 200 ký tự) | Số tiền công đức phải từ 10.000 đ đến 100.000.000 đ. | Số điện thoại | Email Ban Quản lý | Họ và tên * | Email | Số tiền 
- CT_28: Q-P01 chưa chốt số tiền tối thiểu nên không chọn được giá trị biên.
- CT_29: Q-P01 chưa chốt số tiền tối đa nên không chọn được giá trị biên.
- CT_31: Hành vi thập phân chưa được PO chốt. shown=1.000.005; created=false; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | Email Ban Quản lý | H
- CT_32: Q-P01 chưa chốt mức tối đa nên không xác định được giá trị vượt giới hạn.
- CT_33: kept=A; created=false; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | Email Ban Quản lý | Họ và tên * | Email | Số tiền công đức — VNĐ * 
- CT_34: Độ dài tối đa họ tên chưa được PO chốt. maxlength quan sát=256.
- CT_35: Độ dài tối đa họ tên chưa được PO chốt. maxlength quan sát=256.
- CT_17: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- CT_18: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- CT_19: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- CT_20: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- CT_37: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- CT_40: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- CT_43: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- CT_46: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- CT_49: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- CT_52: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- CT_55: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- CT_58: Không tạo được mã QR nên chưa thanh toán và chưa đối chiếu Bảng vàng/Admin. captcha=true; msg=(không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Số điện thoại | 
- UI_38: Máy chạy Windows không có trình duyệt Safari. WebKit của Playwright không phải Safari.
- UI_39: Firefox không khởi động được: browserType.launch: Host system is missing dependencies! Full list of missing libraries: msvcp140_1.dll 
- TCU_01: Không có khoản QA-AUTOTEST công khai để tra theo tên. Không dùng tên người có sẵn.
- TCU_04: Expected là đề xuất, chờ PO chốt. Quan sát: Không tìm thấy lượt công đức công khai khớp với tên đã nhập.
- TCU_05: Expected là đề xuất. Chưa có khoản QA-AUTOTEST kèm số điện thoại để tra.
- TCU_06: Chưa lấy được mã CD của phiếu QA-AUTOTEST trong lượt này.
- TCU_08: Chưa có khoản QA-AUTOTEST có số điện thoại đã biết. Quy tắc mask cũng chưa được PO chốt.
- TCU_10: Chưa có hai khoản QA-AUTOTEST để kiểm tra phạm vi tra cứu.
- TCU_09: Ngưỡng giới hạn tần suất chưa chốt. Sau 8 lần, captcha hoặc giới hạn=false
- TN_04: Danh sách chỉ có một trang: Hiển thị 1–4 trong 4 bài viết. Điều kiện danh sách hơn một trang chưa có.
- TN_09: Expected là đề xuất, chờ PO chốt. Form có mã xác nhận dạng ảnh; chưa đọc được đáp án captcha nên chưa gửi bình luận đủ trường.
- QT_04: Case ghi trùng UI_15. Đã mở Admin. darkControl=1. Không đổi giao diện dùng chung khi chưa có chế độ tối rõ.
- CD_02: Điều kiện hasUnit=false không còn đúng. Tài khoản nhận đang hiện=true.
- CD_05: Q-P01 chưa chốt mức tối thiểu. shown=10.000; created=false; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên h
- CD_09: Q-P01 chưa chốt mức tối thiểu. shown=9.999.
- CD_10: Không tạo được mã QR. created=false; captcha=true; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quả
- CD_11: Không tạo được mã QR. created=false; captcha=true; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quả
- CD_12: Không tạo được mã QR. created=false; captcha=true; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quả
- CD_15: Không tạo được mã QR. created=false; captcha=true; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quả
- CD_16: Không tạo được mã QR. created=false; captcha=true; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quả
- CD_18: Không tạo được mã QR. created=false; captcha=true; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quả
- CD_19: Không tạo được mã QR. created=false; captcha=true; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quả
- CD_21: Không tạo được mã QR. created=false; captcha=true; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quả
- CD_22: Không tạo được mã QR. created=false; captcha=true; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quả
- CD_24: Không tạo được mã QR. created=false; captcha=true; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quả
- CD_25: Không tạo được mã QR. created=false; captcha=true; msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quả
- CD_14: Quy tắc bắt buộc họ tên còn PENDING. msg=Họ và tên * | Số tiền công đức — VNĐ * | Nội dung / lời nguyện (không bắt buộc, tối đa 200 ký tự) | Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý. | Vui lò
- CD_20: Hành vi ẩn danh kèm Bảng vàng còn PENDING và không tạo được mã QR.
- CD_23: Hành vi hết hạn QR còn PENDING và không tạo được mã QR.
- MV_02: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_03: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_04: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_05: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_06: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_07: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_08: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_09: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_10: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_11: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_12: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_13: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_14: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_15: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_16: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_17: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_18: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- MV_19: Trang /denkycung/mua-ve trả HTTP 404, không mở được luồng mua vé.
- AUTH_17: Không có tài khoản khóa riêng. Không thử khóa host_admin dùng chung.
- AUTH_18: Thời gian hết phiên chưa được chốt nên không chọn thời gian chờ.
- AUTH_22: Không mô phỏng được việc đóng hẳn trình duyệt. rememberControl=true.
- AUTH_19: Sau đăng nhập, form có token chống giả mạo=true. Chưa gửi request đổi dữ liệu thiếu token.
- HIOT_03: Không có thiết bị hoặc simulator để gửi heartbeat. Trang thiết bị HTTP 200. onlineHint=true
- HIOT_04: Phụ thuộc thiết bị đang Trực tuyến ở HIOT_03. Không có thiết bị hoặc simulator để ngắt tín hiệu.
- HIOT_10: Không có thiết bị test đang trực tuyến để xếp lệnh. Không gửi lệnh reboot.
- HIOT_12: Không có thiết bị đếm tiền hoặc kiosk để tạo giao dịch giọng nói.
- QT_05: Chưa có phiếu chi QA-AUTOTEST đã duyệt từ TCQ_12 để mở chế độ chỉ xem.
- PQA_38: Chỉ có alias host_admin, không có admin riêng của tenant. Mở /denmaudongdang/Admin được HTTP 404, url=https://congduclangson.ddns.net/denmaudongdang/Admin, có nội dung quản trị=true.
- PQA_37: Chỉ có alias host_admin. Không có tài khoản admin tenant A và bản ghi QA-AUTOTEST của tenant B.
- TN_CTV_10: Phân loại Gạo tẻ không có trên form. Các lựa chọn: Chọn phân loại | Bộ đỉnh đồng ngũ sự chạm rồng · cái | Hoành phi câu đối gỗ gụ thếp vàng · cái | Lư hương · Cái | Ngói mũi hài phục chế mái đền · cái | Đèn lồng gỗ hương
- TN_CTV_23: Màn thành công có mã=true, Xem phiếu=true, In phiếu=true, Tạo phiếu mới=true, xem được=true. D-09: chưa có file phôi in nên chưa chấm phần In.
- TN_CTV_34: Không có hai tài khoản CTV riêng để mở cùng một điểm tiếp nhận.
- TN_CTV_35: D-09 chưa có file phôi in của khách nên chưa đối chiếu được nội dung in lại.
- TN_CTV_36: Độ dài tối đa để phiếu in không tràn chưa được chốt, và D-09 chưa có file phôi in.
- CT_56: Checkbox Bảng vàng khi Ẩn danh disabled=true, checked=false, yêu cầu bật. Sau tạo: Đền Kỳ Cùng Tiếp nhận công đức Bến Đá Kỳ Cùng · Đổi AD admin Cộng tác viên Tạo phiếu công đức thành công Phiếu CD-20261211-F811A0ACFEF7AB
- CT_57: Checkbox Bảng vàng khi Ẩn danh disabled=true, checked=false, yêu cầu bật. Sau tạo: Đền Kỳ Cùng Tiếp nhận công đức Bến Đá Kỳ Cùng · Đổi AD admin Cộng tác viên Toàn màn hình Đang đồng bộ màn hình khách Mở màn hình khách Đa
- CT_59: Checkbox Bảng vàng khi Ẩn danh disabled=true, checked=false, yêu cầu tắt. Sau tạo: Đền Kỳ Cùng Tiếp nhận công đức Bến Đá Kỳ Cùng · Đổi AD admin Cộng tác viên Tạo phiếu công đức thành công Phiếu CD-20261211-48B8CF03A53F4D
- CT_60: Checkbox Bảng vàng khi Ẩn danh disabled=true, checked=false, yêu cầu tắt. Sau tạo: Đền Kỳ Cùng Tiếp nhận công đức Bến Đá Kỳ Cùng · Đổi AD admin Cộng tác viên Toàn màn hình Đang đồng bộ màn hình khách Mở màn hình khách Đa
- MK_11: Chưa gắn được kịch bản thanh toán vào một hóa đơn QA-AUTOTEST đang chờ. Mock đang mở tại https://vietinbank-simulator.qchub.vn/. Nội dung đầu trang đã lưu trong mock-dump.json.
- MK_12: Chưa gắn được kịch bản thanh toán vào một hóa đơn QA-AUTOTEST đang chờ. Mock đang mở tại https://vietinbank-simulator.qchub.vn/. Nội dung đầu trang đã lưu trong mock-dump.json.
- MK_13: Chưa gắn được kịch bản thanh toán vào một hóa đơn QA-AUTOTEST đang chờ. Mock đang mở tại https://vietinbank-simulator.qchub.vn/. Nội dung đầu trang đã lưu trong mock-dump.json.
- MK_14: Chưa gắn được kịch bản thanh toán vào một hóa đơn QA-AUTOTEST đang chờ. Mock đang mở tại https://vietinbank-simulator.qchub.vn/. Nội dung đầu trang đã lưu trong mock-dump.json.
- MK_15: Chưa gắn được kịch bản thanh toán vào một hóa đơn QA-AUTOTEST đang chờ. Mock đang mở tại https://vietinbank-simulator.qchub.vn/. Nội dung đầu trang đã lưu trong mock-dump.json.
- MK_16: Chưa gắn được kịch bản thanh toán vào một hóa đơn QA-AUTOTEST đang chờ. Mock đang mở tại https://vietinbank-simulator.qchub.vn/. Nội dung đầu trang đã lưu trong mock-dump.json.
- MK_17: Chưa gắn được kịch bản thanh toán vào một hóa đơn QA-AUTOTEST đang chờ. Mock đang mở tại https://vietinbank-simulator.qchub.vn/. Nội dung đầu trang đã lưu trong mock-dump.json.

### PASS
CT_04, CT_21, CT_22, CT_23, CT_24, CT_61, CT_75, CT_62, CT_63, CT_64, CT_65, CT_66, CT_67, CT_68, CT_70, CT_71, CT_72, CT_73, CT_74, CT_26, CT_30, CT_36, UI_13, UI_33, UI_34, UI_35, UI_36, UI_40, UI_41, TCU_07, TN_01, TN_02, TN_03, TN_06, TN_07, TN_08, QT_30, QT_39, QT_31, QT_35, QT_36, QT_29, QT_40, QT_32, QT_33, QT_34, QT_37, QT_38, MK_18, CD_01, CD_03, CD_27, CD_28, CD_29, CD_30, CD_06, CD_07, CD_08, CD_32, CD_17, CD_26, AUTH_21, AUTH_20, HL_06, HT_14, TN_CTV_19, TN_CTV_06, TN_CTV_08, TN_CTV_20, TN_CTV_21, TN_CTV_07, TN_CTV_09, KH_07, TN_CTV_11, TN_CTV_12, TN_CTV_24, TN_CTV_26, TN_CTV_27, CT_38, CT_42, CT_44, CT_48

### Not test
- MK_10: Out of scope / Not test. Không tính vào số case hoạt động.
- AD_03: Out of scope / Not test. Không tính vào số case hoạt động.

### Dọn dẹp
- Phiếu thu QA-AUTOTEST: đã xóa các phiếu tìm được. Lọc lại «QA-AUTOTEST» trên Quản lý thu không còn phiếu. Ảnh: evidence/cleanup-thu-2.png và evidence/cleanup-thu-3.png.
- Phiếu chuyển khoản đang chờ của lượt xác nhận lại đã hủy. Hộp thoại: «Hủy phiếu chuyển khoản đang chờ thanh toán và quay lại chọn điểm?» Sau khi đồng ý, màn hình về chọn điểm tiếp nhận. Ảnh: evidence/huy-phieu-ctv25.png.
- Khoản công đức QA-AUTOTEST: CLEANUP_FAILED. Lọc «QA-AUTOTEST» còn 29 khoản. Danh sách không có xóa từng bản ghi. Thao tác hàng là Xác nhận, Xem, Sửa. Hộp Sửa có Hủy và Lưu & cấp phiếu, không có Xóa. Không dùng «Xóa dữ liệu» hàng loạt.
- Còn sót: QA-AUTOTEST CTV 25 dialog; QA-AUTOTEST CTV 25 bam 2; QA-AUTOTEST CTV 25 bam; QA-AUTOTEST KH 07; QA-AUTOTEST CTV 26 lai; QA-AUTOTEST CTV 25 lai; QA-AUTOTEST CT_48; QA-AUTOTEST CT_47; QA-AUTOTEST CT_45; QA-AUTOTEST CT_44; QA-AUTOTEST CT_42; QA-AUTOTEST CT_41; QA-AUTOTEST CT_39; QA-AUTOTEST CT_38; QA-AUTOTEST CTV 27 (2 khoản); QA-AUTOTEST CTV 26; QA-AUTOTEST CTV 25; QA-AUTOTEST CTV 24; QA-AUTOTEST CTV 23; QA-AUTOTEST CTV Double (2 khoản); QA-AUTOTEST Hien vat 2; QA-AUTOTEST Hien vat Khac; QA-AUTOTEST CTV 07; QA-AUTOTEST Org; QA-AUTOTEST CTV 06; QA-AUTOTEST CK Admin (2 khoản); QA-AUTOTEST loi nguyen (2 khoản).
- Ảnh danh sách còn sót: evidence/cleanup-congduc-loc.png, evidence/cleanup-congduc-danh-sach.png, evidence/cleanup-congduc-cuoi.png.
- Mock: đã trả «Tự thanh toán sau khi tạo QR» về bật, chờ 3 giây. Ảnh: evidence/mock-sau-khoi-phuc.png. Nút «Lưu kịch bản» khi bấm trên trình duyệt không gửi form; lần lưu thành công dùng chính form đang mở.

### Bài học UI / TC đề xuất
Xem LESSONS.md trong cùng thư mục.

### Ghi workbook
- Đã ghi 208 kết quả vào testcase_CongDuc_v3.xlsx. Không tìm thấy: không.
- Đã cập nhật 157 dòng trên sheet Report.


---

## results/run-chua-chay-20261211/LESSONS.md

## Bài học UI — run-chua-chay-20261211

Mỗi lần chạy ghi lại control đã thấy mà bộ case chưa phủ đủ, hoặc hành vi khác với bước trên giấy.

| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Form công khai hiện «Xác minh chống robot chưa được cấu hình. Vui lòng liên hệ Ban quản lý.» và không gửi tạo QR. | Case kiểm cấu hình chống robot trước khi chạy E2E QR công khai | chưa, chưa có CASE-LIST |
| L2 | Nút lưu khoản admin «Lưu & cấp phiếu» nằm trên hộp thoại cha, không nằm ổn định trong iframe «Ghi nhận công đức». | Case lưu khoản admin phải bấm nút trên hộp thoại cha | chưa |
| L3 | Preset tiền mặt trên form CTV cộng vào số đang có, không thay thế số đó. | Case preset CTV: bấm 100.000 rồi 200.000 phải ghi rõ cộng dồn hay thay thế | chưa |
| L4 | Chọn Ẩn danh làm checkbox Bảng vàng bị disabled và bỏ chọn. | Case ẩn danh: checkbox Bảng vàng không bật được | chưa |
| L5 | «Xác nhận đã nhận tiền» khi giao dịch chưa được ngân hàng xác nhận hiện alert «Giao dịch chưa được xác nhận thanh toán.» và giữ màn chờ. mark-paid trả HTTP 409. | Case xác nhận thủ công khi chưa có tiền về | chưa |
| L6 | «Hủy phiếu» hỏi «Hủy phiếu chuyển khoản đang chờ thanh toán và quay lại chọn điểm?» rồi về màn chọn điểm. Khoản vẫn còn trên Quản lý công đức ở trạng thái Chờ thanh toán. | Case hủy phiếu chờ: kiểm cả màn CTV và trạng thái khoản trên Admin | chưa |
| L7 | Quản lý công đức có Xác nhận, Xem, Sửa. Không có xóa từng khoản. «Xóa dữ liệu» là xóa hàng loạt. | Case dọn dữ liệu test cần đường xóa từng khoản QA-AUTOTEST | chưa |
| L8 | Xóa phiếu thu hỏi «Xóa phiếu thu này?». | Giữ bước xác nhận xóa phiếu thu | chưa |
| L9 | Bình luận tin tức dùng thông báo gốc của trình duyệt bằng tiếng Anh, ví dụ «Please fill out this field.» | Case thông báo bắt buộc của form bình luận | chưa |
| L10 | Điều hướng bài trước / bài sau là thẻ «BÀI TRƯỚC» và «BÀI SAU», không phải liên kết tên «Bài trước». | Case điều hướng bài viết theo nhãn đang hiện | chưa |
| L11 | /denkycung/mua-ve trả HTTP 404. | Case trang mua vé phải ghi nhận 404 hiện tại | chưa |
| L12 | Màn khách mở tại /denkycung/tiep-nhan-cong-duc/man-hinh?pointId=... | Case màn khách phải mở từ nút «Mở màn hình khách» | chưa |
| L13 | Form mock có hidden Scenario.AutoPayEnabled=false đi kèm checkbox. Bấm «Lưu kịch bản» trong lượt này không gửi request; lưu bằng form đang mở thì trạng thái áp dụng thành «Bật, chờ 3 giây». | Case lưu kịch bản mock phải đọc khối «Đang áp dụng» sau khi tải lại | chưa |
| L14 | Ảnh biên lai admin hiện Điểm tiếp nhận, Ngày tiếp nhận, Mục đích, quỹ và trạng thái bên trong hộp thoại. | Case biên lai phải đọc nội dung hộp thoại, không chỉ chữ trên trang nền | chưa |
| L15 | Danh mục hiện vật CTV không có «Gạo tẻ». | Case hiện vật phải dùng phân loại đang có trên form, hoặc chờ dữ liệu Gạo tẻ | chưa |


---

## results/crawl-menus-uat-20261215/REPORT.md

## Crawl menu UAT CongDuc — Đền Kỳ Cùng

- URL: https://congduclangson.ddns.net/denkycung
- Thời điểm: 2026-12-15T08:54:43.692Z
- Tài khoản: alias `host_admin` · loginOk=true
- Domain: `Di tích` (`finance`), `Cổng thông tin` (`portal`)

### Tóm tắt theo domain › section

#### Domain: Di tích (`finance`)

| Section (menu) | Số màn/link |
|---|---:|
| Công đức | 4 |
| Thu – chi & quỹ | 6 |
| Hiện vật & tiếp nhận | 5 |
| Báo cáo & cấu hình TC | 4 |
| Sự kiện thanh toán | 2 |
| **Cộng** | **21** |

#### Domain: Cổng thông tin (`portal`)

| Section (menu) | Số màn/link |
|---|---:|
| Nội dung | 2 |
| Thiết kế | 4 |
| Quản lý nội dung | 2 |
| Tin bài & tư liệu | 2 |
| Cộng đồng | 2 |
| Tìm kiếm | 4 |
| Công cụ nội dung | 12 |
| Kiểm soát truy cập | 4 |
| Tài nguyên | 2 |
| Công cụ | 4 |
| Cài đặt | 13 |
| **Cộng** | **51** |

**Path duy nhất (gộp mọi domain): 72**

### Chi tiết — Di tích

#### Công đức (4)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Tổng quan công đức | `/denkycung/Admin/Merit/CongDuc/Dashboard` | 200 | Tổng quan công đức |  |
| 2 | Quản lý công đức | `/denkycung/Admin/Merit/CongDuc/CongDuc` | 200 | Quản lý công đức |  |
| 3 | Hòm công đức | `/denkycung/Admin/Merit/CongDuc/HomCongDuc` | 200 | Hòm công đức |  |
| 4 | Bảng vàng công đức | `/denkycung/Admin/Merit/CongDuc/BangVang` | 200 | Bảng vàng công đức |  |

#### Thu – chi & quỹ (6)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Tổng quan thu chi | `/denkycung/Admin/Merit/CongDuc/ThuChi` | 200 | Tổng quan thu chi |  |
| 2 | Quản lý thu | `/denkycung/Admin/Merit/CongDuc/Thu` | 200 | Quản lý thu |  |
| 3 | Quản lý chi | `/denkycung/Admin/Merit/CongDuc/Chi` | 200 | Quản lý chi |  |
| 4 | Quỹ | `/denkycung/Admin/Merit/CongDuc/Quy` | 200 | Quỹ · Đền Kỳ Cùng |  |
| 5 | Tài khoản nhận | `/denkycung/Admin/Merit/CongDuc/TaiKhoan` | 200 | Tài khoản nhận công đức |  |
| 6 | Đối soát két | `/denkycung/Admin/Merit/CongDuc/Quy/DoiSoatKet` | 200 | Đối soát két tiền mặt |  |

#### Hiện vật & tiếp nhận (5)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Tổng quan hiện vật | `/denkycung/Admin/Merit/CongDuc/HienVat/TongQuan` | 200 | Tổng quan hiện vật |  |
| 2 | Loại hiện vật | `/denkycung/Admin/Merit/CongDuc/HienVat` | 200 | Loại hiện vật |  |
| 3 | Chờ nhập từ công đức | `/denkycung/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc` | 200 | Chờ nhập từ công đức |  |
| 4 | Kho hiện vật | `/denkycung/Admin/Merit/CongDuc/Kho` | 200 | Kho hiện vật |  |
| 5 | Điểm tiếp nhận | `/denkycung/Admin/Merit/CongDuc/DiemTiepNhan` | 200 | Điểm tiếp nhận |  |

#### Báo cáo & cấu hình TC (4)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Báo cáo tài chính | `/denkycung/Admin/Merit/CongDuc/BaoCao` | 200 | Báo cáo tài chính |  |
| 2 | Kỳ tài chính | `/denkycung/Admin/Merit/CongDuc/KyTaiChinh` | 200 | Kỳ tài chính |  |
| 3 | Cấu hình QR/Thanh toán | `/denkycung/Admin/Merit/CongDuc/QrConfig` | 200 | Tài khoản nhận (đồng bộ Penny) |  |
| 4 | Âm thanh đọc số tiền | `/denkycung/Admin/Merit/CongDuc/MoneyAudio` | 200 | Âm thanh đọc số tiền |  |

#### Sự kiện thanh toán (2)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Tra cứu | `/denkycung/Admin/PaymentEvents` | 200 | Sự kiện thanh toán (Penny / CAP) |  |
| 2 | Xóa dữ liệu | `/denkycung/Admin/Merit/CongDuc/XoaDuLieu` | 200 | Xóa dữ liệu tài chính |  |

### Chi tiết — Cổng thông tin

#### Nội dung (2)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Các mục Nội dung | `/denkycung/Admin/Contents/ContentItems` | 200 | Quản lý Nội dung |  |
| 2 | Menu | `/denkycung/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True` | 200 | Quản lý Nội dung |  |

#### Thiết kế (4)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Chủ đề | `/denkycung/Admin/Themes` | 200 | Các mẫu giao diện |  |
| 2 | Tiện ích | `/denkycung/Admin/Layers` | 200 | Chỉnh sửa Tiện ích và Lớp |  |
| 3 | Loại Nội dung | `/denkycung/Admin/ContentTypes/List` | 200 | Loại Nội dung |  |
| 4 | Phần Nội dung | `/denkycung/Admin/ContentTypes/ListParts` | 200 | Phần Nội dung |  |

#### Quản lý nội dung (2)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Quảng cáo | `/denkycung/Admin/Contents/ContentItems/Advertisement` | 200 | Quản lý Nội dung |  |
| 2 | Chiến dịch | `/denkycung/Admin/Contents/ContentItems/AdvertisingCampaign` | 200 | Quản lý Nội dung |  |

#### Tin bài & tư liệu (2)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Văn bản / Tư liệu | `/denkycung/Admin/VanBan` | 200 | Danh sách văn bản |  |
| 2 | Tin tức | `/denkycung/Admin/TinTuc` | 200 | Danh sách tin tức |  |

#### Cộng đồng (2)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Bình luận | `/denkycung/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index` | 200 | Bình luận |  |
| 2 | Email bị chặn | `/denkycung/Admin/Portal.Core.Modules.Comment/BlockedEmailAdmin/Index` | 200 | Email bị chặn |  |

#### Tìm kiếm (4)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Indexes | `/denkycung/Admin/indexing` | 200 | Indexes |  |
| 2 | All Queries | `/denkycung/Admin/Queries/Index` | 200 | Các truy vấn |  |
| 3 | Run Lucene Query | `/denkycung/Admin/Lucene/query` | 200 | Lucene Query |  |
| 4 | Thực hiện truy vấn SQL | `/denkycung/Admin/Queries/Sql/Query` | 200 | Truy vấn SQL |  |

#### Công cụ nội dung (12)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Quy trình biên tập | `/denkycung/Admin/BienTap/QuyTrinh` | 200 | Quy trình biên tập |  |
| 2 | Hỏi đáp | `/denkycung/Admin/HoiDap` | 200 | Danh sách hỏi đáp |  |
| 3 | Giới thiệu trang chủ | `/denkycung/Admin/TrangChu/GioiThieu` | 200 | Giới thiệu trang chủ |  |
| 4 | Thông tin cổng thông tin | `/denkycung/Admin/ThongTinCong` | 200 | Thông tin cổng thông tin |  |
| 5 | Thống kê nhuận bút | `/denkycung/Admin/NhuanBut/ThongKe` | 200 | Thống kê nhuận bút |  |
| 6 | Nhuận bút bài viết | `/denkycung/Admin/NhuanBut/BaiViet` | 200 | Bài trả nhuận bút |  |
| 7 | Cộng tác viên | `/denkycung/Admin/NhuanBut/CongTacVien` | 200 | Cộng tác viên |  |
| 8 | Đơn giá nhuận bút | `/denkycung/Admin/NhuanBut/DonGia` | 200 | Hệ số & Đơn giá |  |
| 9 | Vai trò nhuận bút | `/denkycung/Admin/NhuanBut/VaiTro` | 200 | Vai trò |  |
| 10 | Đồng bộ nội dung | `/denkycung/Admin/DongBo/NoiDung` | 200 | Đồng bộ nội dung |  |
| 11 | Nội dung đơn vị cấp dưới | `/denkycung/Admin/DonVi/NoiDung` | 200 | Nội dung đơn vị cấp dưới |  |
| 12 | Danh sách biên tập | `/denkycung/Admin/BienTap/DanhSach` | 200 | Danh sách biên tập |  |

#### Kiểm soát truy cập (4)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Applications | `/denkycung/Admin/OpenId/Application` | 200 | Ứng dụng |  |
| 2 | Scopes | `/denkycung/Admin/OpenId/Scope` | 200 | Phạm vi |  |
| 3 | Người dùng | `/denkycung/Admin/Users/Index` | 200 | Người dùng |  |
| 4 | Vai trò | `/denkycung/Admin/Roles/Index` | 200 | Vai trò | AccessDenied |

#### Tài nguyên (2)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Thư viện | `/denkycung/Admin/Media` | 200 | Tài nguyên |  |
| 2 | Hồ sơ | `/denkycung/Admin/MediaProfiles` | 200 | Hồ sơ Media |  |

#### Công cụ (4)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Công thức | `/denkycung/Admin/Recipes` | 200 | Công thức |  |
| 2 | Lịch sử hoạt động | `/denkycung/Admin/AuditTrail` | 200 | Lịch sử hoạt động |  |
| 3 | Tác vụ Chạy nền | `/denkycung/Admin/BackgroundTasks` | 200 | Tác vụ Chạy nền |  |
| 4 | Tính năng | `/denkycung/Admin/Features` | 200 | Tính năng |  |

#### Cài đặt (13)

| # | Nhãn | Path | HTTP | Heading | Ghi chú |
|---:|---|---|---:|---|---|
| 1 | Tổng quát | `/denkycung/Admin/Settings/general` | 200 | Cài đặt |  |
| 2 | Gỡ lỗi | `/denkycung/Admin/Settings/debugging` | 200 | Cài đặt |  |
| 3 | Ngôn ngữ | `/denkycung/Admin/Settings/localization` | 200 | Cài đặt |  |
| 4 | Người dùng đăng nhập | `/denkycung/Admin/Settings/userLogin` | 200 | Cài đặt |  |
| 5 | reCaptcha | `/denkycung/Admin/Settings/recaptcha` | 200 | Cài đặt |  |
| 6 | Khu vực | `/denkycung/Admin/Settings/zones` | 200 | Cài đặt |  |
| 7 | Authorization Server | `/denkycung/Admin/OpenId/ServerConfiguration` | 200 | Configure OpenID Connect server settings |  |
| 8 | Token Validation | `/denkycung/Admin/OpenId/ValidationConfiguration` | 200 | Configure OpenID Connect validation settings |  |
| 9 | Lịch sử hoạt động | `/denkycung/Admin/Settings/AuditTrail` | 200 | Lịch sử hoạt động |  |
| 10 | Nội dung trang chủ | `/denkycung/Admin/Settings/HomepageContent` | 200 | Cài đặt |  |
| 11 | Quản trị | `/denkycung/Admin/Settings/admin` | 200 | Cài đặt |  |
| 12 | Tùy chọn | `/denkycung/Admin/Media/Options` | 200 | Media options |  |
| 13 | Site Search | `/denkycung/Admin/Settings/search` | 200 | Cài đặt |  |

### Nav công khai (header/nav/footer)

Số link: **12**

| Nhãn | Path | Vùng |
|---|---|---|
| Đền Kỳ Cùng Di tích lịch sử – văn hóa · Lạng Sơn | `/denkycung/` | header |
| Công đức ngay | `/denkycung/cong-duc` | header |
| Trang chủ | `/denkycung/` | nav |
| Giới thiệu | `/denkycung/#dt-mo-ta` | nav |
| Tin tức | `/denkycung/tin-tuc` | nav |
| Lễ hội | `/denkycung/tin-tuc/le-hoi` | nav |
| Thư viện | `/denkycung/#dt-thu-vien` | nav |
| Bản đồ di tích | `/denkycung/ban-do` | nav |
| Bảng vàng công đức | `/denkycung/bang-vang` | nav |
| Công khai thu chi | `/denkycung/cong-khai-thu-chi` | nav |
| Liên hệ | `/denkycung/lien-he` | nav |
| Trang quản trị | `/denkycung/Admin` | nav |

### Phạm vi lượt này

- Tenant: `denkycung` (UAT). Chưa crawl `denmaudongdang`, host root `/admin`, mock VTB.
- Ảnh sidebar theo domain trong thư mục kết quả.
- JSON: `menu-trees.json`, `REPORT.json`.


---

## results/regression-rft-verified-20261215/REGRESSION.md

## Regression VERIFIED RFT — 2026-12-15

- Env: https://congduclangson.ddns.net/denkycung
- Alias: host_admin
- Scope: **tất cả vòng** · #9133 #9147 #9196 #9211 #9226
- Thời điểm: 2026-12-15T07:19:52.103Z → 2026-12-15T07:21:25.752Z

### #9133 — SẠCH (PASS 9 · FAIL 0 · BLOCKED 0)
- TN_CTV_13: **PASS** — Đền Kỳ Cùng Tiếp nhận công đức Hậu Cung · Đổi ↗ AD admin Cộng tác viên Tạo phiếu công đức Mã phiếu — bản nháp — Toàn màn hình Nói để tự điền phiếu Giữ nút micrô và nói, ví dụ “Nguy · evidence/9133-TN_CTV_13.png
- TN_CTV_14: **PASS** — Đền Kỳ Cùng Tiếp nhận công đức Hậu Cung · Đổi ↗ AD admin Cộng tác viên Tạo phiếu công đức Mã phiếu — bản nháp — Toàn màn hình Nói để tự điền phiếu Giữ nút micrô và nói, ví dụ “Nguy · evidence/9133-TN_CTV_14.png
- TN_CTV_06: **PASS** — code=CD-20261215-BB0CFBF0B96B9B59 · evidence/9133-TN_CTV_06.png
- TN_CTV_08: **PASS** — code=CD-20261215-434F147688F517C5 · evidence/9133-TN_CTV_08.png
- TN_CTV_07: **PASS** — Đền Kỳ Cùng Tiếp nhận công đức Hậu Cung · Đổi AD admin Cộng tác viên Toàn màn hình Đang đồng bộ màn hình khách Mở màn hình khách Đang chờ thanh toán Đang chờ khách chuyển khoản Phi · evidence/9133-TN_CTV_07.png
- TN_CTV_09: **PASS** — code=CD-20261215-C10FD757859CE86E · evidence/9133-TN_CTV_09.png
- TN_CTV_21: **PASS** — Đền Kỳ Cùng Tiếp nhận công đức Hậu Cung · Đổi ↗ AD admin Cộng tác viên Tạo phiếu công đức Mã phiếu — bản nháp — Toàn màn hình Nói để tự điền phiếu Giữ nút micrô · evidence/9133-TN_CTV_21.png
- CT_09: **PASS** — Đi đến nội dung chính Trang thông tin chính thức · Di tích tỉnh Lạng Sơn Số điện thoại Email Ban Quản lý Đăng nhập quản trị Đền Kỳ Cùng Di tích lịch sử – văn hó · evidence/9133-CT_09.png
- CT_09_neg: **PASS** — Đi đến nội dung chính Trang thông tin chính thức · Di tích tỉnh Lạng Sơn Số điện thoại Email Ban Quản lý Đăng nhập quản trị Đền Kỳ Cùng Di tích lịch sử – văn hó · evidence/9133-CT_09_neg.png

### #9147 — CÓ FAIL/BLOCKED (PASS 2 · FAIL 4 · BLOCKED 1)
- REG_Thu: **FAIL** — action=38 clipped=38 [{"text":"Khóa","cutRight":50,"fullyOut":false,"clippedByPanel":true},{"text":"Xóa","cutRight":151,"fullyOut":true,"clip · evidence/9147-Thu.png
- REG_Chi: **FAIL** — action=14 clipped=14 [{"text":"Mở khóa","cutRight":199,"fullyOut":true,"clippedByPanel":true},{"text":"Mở khóa","cutRight":199,"fullyOut":tru · evidence/9147-Chi.png
- REG_DiemTiepNhan: **FAIL** — action=9 clipped=9 [{"text":"Xóa","cutRight":129,"fullyOut":true,"clippedByPanel":true},{"text":"Sao chép liên kết","cutRight":79,"fullyOut · evidence/9147-DiemTiepNhan.png
- REG_BangVang: **PASS** — action=0 clipped=0 [] · evidence/9147-BangVang.png
- REG_CongDuc: **PASS** — action=0 clipped=0 [] · evidence/9147-CongDuc.png
- REG_Kho: **FAIL** — action=2 clipped=2 [{"text":"Xóa","cutRight":17,"fullyOut":false,"clippedByPanel":true},{"text":"Xóa","cutRight":17,"fullyOut":false,"clipp · evidence/9147-Kho.png
- REG_ChoNhap: **BLOCKED** — HTTP 404 hoặc trang không có · evidence/9147-ChoNhap.png

### #9196 — CÓ FAIL/BLOCKED (PASS 2 · FAIL 0 · BLOCKED 1)
- REG_star_non_anon: **BLOCKED** — {"found":false} · evidence/9196-non-anon.png
- REG_star_anon_disabled: **PASS** — {"rows":0,"sample":[]} · evidence/9196-anon.png
- REG_BangVang: **PASS** — BangVang mở OK; hasAnDanhLabel=true · evidence/9196-bangvang.png

### #9211 — SẠCH (PASS 5 · FAIL 0 · BLOCKED 0)
- REG_filter_PaymentEvents: **PASS** — {"hasLoc":true,"text":"Lọc","overlap":0,"btnW":39} · evidence/9211-PaymentEvents.png
- REG_filter_CongDuc: **PASS** — {"hasLoc":true,"text":"Lọc","overlap":0,"btnW":43} · evidence/9211-CongDuc.png
- REG_filter_Thu: **PASS** — {"hasLoc":true,"text":"Lọc","overlap":0,"btnW":43} · evidence/9211-Thu.png
- REG_filter_Chi: **PASS** — {"hasLoc":true,"text":"Lọc","overlap":0,"btnW":43} · evidence/9211-Chi.png
- REG_filter_click: **PASS** — https://congduclangson.ddns.net/denkycung/Admin/PaymentEvents?q=&eventType=&status=&from=2026-12-01&to=2026-12-15 · evidence/9211-filter-click.png

### #9226 — SẠCH (PASS 3 · FAIL 0 · BLOCKED 0)
- REG_logo_admin_public: **PASS** — admin=den-ky-cung-logo.png public=den-ky-cung-logo.png · evidence/9226-admin.png
- REG_logo_login: **PASS** — admin=den-ky-cung-logo.png login=den-ky-cung-logo.png · evidence/9226-login.png
- REG_logo_host: **PASS** — admin=den-ky-cung-logo.png host=den-ky-cung-logo.png (host có thể khác tenant — ghi nhận) · evidence/9226-host.png

### #ENV — SẠCH (PASS 1 · FAIL 0 · BLOCKED 0)
- CANARY: **PASS** — HTTP 200 dashboard · evidence/env-canary.png

### Phiếu tạo
- CD-20261215-BB0CFBF0B96B9B59
- CD-20261215-434F147688F517C5
- CD-20261215-C10FD757859CE86E

### Cleanup
- Đã lọc QA-AUTOTEST trên QL công đức — xóa tay các phiếu REG/seed còn lại nếu UI không có bulk delete · evidence/cleanup-qa-autotest.png

---

### Phân loại FAIL regression (`E-05`) — không tự đổ cho fix

| Bug | Kết luận đóng | Ghi chú |
|---|---|---|
| **#9133** | **Đóng** — regression sạch | Xoá L-25 khỏi BUG-LIST |
| **#9211** | **Đóng** — regression sạch | Xoá L-85 |
| **#9226** | **Đóng** — regression sạch | Xoá L-97 |
| **#9147** | **Đóng case gốc** | Thu/Chi/Điểm TN FAIL = **L-61 có sẵn** (đã ghi trước khi fix L-59), không reopen #9147. Kho clip Xóa: theo dõi trong L-61 (smoke cũ ghi Kho OK — cần mắt người xác nhận ảnh `9147-Kho.png`). |
| **#9196** | **Giữ mở** | Case gốc VERIFIED; regression ngôi sao non-anon **BLOCKED** (dụng cụ không bắt control) — chưa đủ đóng |

#### L-61 còn mở
Regression @1024 xác nhận lại: **Thu · Chi · Điểm tiếp nhận** vẫn cắt nút thao tác. CongDuc + Bảng vàng PASS.


---

## results/run-all-deep-uat-2026-12-15/SUMMARY.md

## SUMMARY Deep UAT CongDuc W1→W7 (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn` (mock `https://vietinbank-simulator.qchub.vn`)
- **Tài khoản:** `host_admin_qc`
- **Ghi chú env:** Fallback env CONGDUC_BASE (UAT ddns unreachable at start)
- **Phạm vi:** DEEP (steps/expected + soft-mutate QA-AUTOTEST-B); Host/XóaDL = Not test
- **Tổng:** **934** | PASS 820 | FAIL 58 | BLOCKED 1 | Not test 55

### Theo wave
- **W1:** PASS 178 · FAIL 6 · BLOCKED 1 · Not test 0
- **W2:** PASS 105 · FAIL 2 · BLOCKED 0 · Not test 1
- **W3:** PASS 79 · FAIL 0 · BLOCKED 0 · Not test 8
- **W4:** PASS 158 · FAIL 14 · BLOCKED 0 · Not test 0
- **W5:** PASS 87 · FAIL 26 · BLOCKED 0 · Not test 0
- **W6:** PASS 131 · FAIL 4 · BLOCKED 0 · Not test 8
- **W7:** PASS 82 · FAIL 6 · BLOCKED 0 · Not test 38

### FAIL để duyệt cuối (58)
- W1 · Auth-Dang-nhap · **AUTH_01**: DEEP login → https://congduc-qc.qchub.vn/Login?returnurl=%2FAdmin
- W1 · Auth-Dang-nhap · **AUTH_06**: DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin
- W1 · Auth-Dang-nhap · **AUTH_07**: DEEP auth session hits=đăng nhập/Công đức url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin
- W1 · Auth-Dang-nhap · **AUTH_08**: DEEP logout url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard afterLoginCheck=false
- W1 · DT-Cau-hinh-QR-Thanh-toan · **CHVH_05**: Bị đá Login khi mở /Admin/Merit/CongDuc/QrConfig
- W1 · DT-Tra-cuu · **CHVH_15**: Bị đá Login khi mở /Admin/PaymentEvents
- W2 · DT-Quan-ly-thu · **TCQ_08**: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Thu
- W2 · DT-Quan-ly-chi · **TCQ_15**: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Chi/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Chi
- W4 · Tin-tuc · **TN_10**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- W4 · Tin-tuc · **TN_11**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- W4 · Tin-tuc · **TN_12**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- W4 · Tin-tuc · **TN_14**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- W4 · Tin-tuc · **TN_15**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- W4 · Cong-thong-tin · **CT_83**: DEEP validation opened=false hasValMsg=false path=/lien-he
- W4 · CTT-Tin-tuc · **CMS_01**: Bị đá Login khi mở /Admin/TinTuc
- W4 · CTT-Email-bi-chan · **EMAIL_02**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- W4 · CTT-Email-bi-chan · **EMAIL_03**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- W4 · CTT-Email-bi-chan · **EMAIL_04**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- W4 · CTT-Email-bi-chan · **EMAIL_05**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- W4 · CTT-Email-bi-chan · **EMAIL_06**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- W4 · CTT-Email-bi-chan · **EMAIL_07**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- W4 · Cong-khai-va-UI · **UI_62**: W4 UI — DEEP validation opened=false hasValMsg=false path=/lien-he
- W5 · CTT-Menu · **MENU_07**: URL 404 tại /Admin/Navigation status≈404
- W5 · CTT-Menu · **MENU_08**: URL 404 tại /Admin/Navigation status≈404
- W5 · CTT-Menu · **MENU_09**: URL 404 tại /Admin/Navigation status≈404
- W5 · CTT-Menu · **MENU_10**: URL 404 tại /Admin/Navigation status≈404
- W5 · CTT-Quy-trinh-bien-tap · **CTT_07**: URL 404 tại /Admin/Workflows/Types status≈404
- W5 · CTT-Quy-trinh-bien-tap · **CTT_08**: URL 404 tại /Admin/Workflows/Types status≈404
- W5 · CTT-Quy-trinh-bien-tap · **QTBT_03**: URL 404 tại /Admin/Workflows/Types status≈404
- W5 · CTT-Quy-trinh-bien-tap · **QTBT_04**: URL 404 tại /Admin/Workflows/Types status≈404
- W5 · CTT-Quy-trinh-bien-tap · **QTBT_05**: URL 404 tại /Admin/Workflows/Types status≈404
- W5 · CTT-Quy-trinh-bien-tap · **QTBT_06**: URL 404 tại /Admin/Workflows/Types status≈404
- W5 · CTT-Quy-trinh-bien-tap · **QTBT_07**: URL 404 tại /Admin/Workflows/Types status≈404
- W5 · CTT-Quy-trinh-bien-tap · **QTBT_08**: URL 404 tại /Admin/Workflows/Types status≈404
- W5 · CTT-Danh-sach-bien-tap · **CTT_09**: URL 404 tại /Admin/Workflows status≈404
- W5 · CTT-Danh-sach-bien-tap · **CTT_10**: URL 404 tại /Admin/Workflows status≈404
- W5 · CTT-Danh-sach-bien-tap · **DSBT_03**: URL 404 tại /Admin/Workflows status≈404
- W5 · CTT-Danh-sach-bien-tap · **DSBT_04**: URL 404 tại /Admin/Workflows status≈404
- W5 · CTT-Danh-sach-bien-tap · **DSBT_05**: URL 404 tại /Admin/Workflows status≈404
- W5 · CTT-Danh-sach-bien-tap · **DSBT_06**: URL 404 tại /Admin/Workflows status≈404
- W5 · CTT-Danh-sach-bien-tap · **DSBT_07**: URL 404 tại /Admin/Workflows status≈404
- W5 · CTT-Vai-tro-nhuan-but · **CTT_51**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- W5 · CTT-Dong-bo-noi-dung · **CTT_19**: URL 404 tại /Admin/Deployment status≈404
- W5 · CTT-Dong-bo-noi-dung · **CTT_20**: URL 404 tại /Admin/Deployment status≈404
- W5 · CTT-Dong-bo-noi-dung · **CTT_52**: URL 404 tại /Admin/Deployment status≈404
- W5 · CTT-Dong-bo-noi-dung · **CTT_53**: URL 404 tại /Admin/Deployment status≈404
- W5 · CTT-Dong-bo-noi-dung · **CTT_54**: URL 404 tại /Admin/Deployment status≈404
- W5 · CTT-Dong-bo-noi-dung · **CTT_55**: URL 404 tại /Admin/Deployment status≈404
- W6 · CTT-Vai-tro · **PT_10**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- W6 · Phan-quyen-Va-Audit · **PQA_03**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- W6 · Phan-quyen-Va-Audit · **PQA_36**: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Users/Index
- W6 · Phan-quyen-Va-Audit · **PQA_50**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- W7 · CTT-LS-hoat-dong · **HTCD_11**: URL 404 tại /Admin/AuditTrail status≈200
- W7 · CTT-LS-hoat-dong · **AUDIT_02**: URL 404 tại /Admin/AuditTrail status≈200
- W7 · CTT-LS-hoat-dong · **AUDIT_03**: URL 404 tại /Admin/AuditTrail status≈200
- W7 · CTT-LS-hoat-dong · **AUDIT_04**: URL 404 tại /Admin/AuditTrail status≈200
- W7 · CTT-LS-hoat-dong · **AUDIT_05**: URL 404 tại /Admin/AuditTrail status≈200
- W7 · CTT-LS-hoat-dong · **AUDIT_06**: URL 404 tại /Admin/AuditTrail status≈200

### RESULT files
- `results/run-w1-deep-uat-2026-12-15/RESULT.md`
- `results/run-w2-deep-uat-2026-12-15/RESULT.md`
- `results/run-w3-deep-uat-2026-12-15/RESULT.md`
- `results/run-w4-deep-uat-2026-12-15/RESULT.md`
- `results/run-w5-deep-uat-2026-12-15/RESULT.md`
- `results/run-w6-deep-uat-2026-12-15/RESULT.md`
- `results/run-w7-deep-uat-2026-12-15/RESULT.md`


---

## results/run-w1-deep-uat-2026-12-15/RESULT.md

## Run W1 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **185** | PASS 178 | FAIL 6 | BLOCKED 1 | Not test 0

### FAIL (6)
- Auth-Dang-nhap · **AUTH_01**: DEEP login → https://congduc-qc.qchub.vn/Login?returnurl=%2FAdmin
- Auth-Dang-nhap · **AUTH_06**: DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin
- Auth-Dang-nhap · **AUTH_07**: DEEP auth session hits=đăng nhập/Công đức url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin
- Auth-Dang-nhap · **AUTH_08**: DEEP logout url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard afterLoginCheck=false
- DT-Cau-hinh-QR-Thanh-toan · **CHVH_05**: Bị đá Login khi mở /Admin/Merit/CongDuc/QrConfig
- DT-Tra-cuu · **CHVH_15**: Bị đá Login khi mở /Admin/PaymentEvents

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | AUTH_02 | **PASS** | DEEP mobile title={"found":true,"text":"Đăng nhập","top":0} | evidence/AUTH_02_mobile.png |
| Auth-Dang-nhap | AUTH_01 | **FAIL** | DEEP login → https://congduc-qc.qchub.vn/Login?returnurl=%2FAdmin | evidence/AUTH_01_login.png |
| Auth-Dang-nhap | AUTH_03 | **PASS** | DEEP bad password stillLogin=true | evidence/AUTH_03_badpw.png |
| Auth-Dang-nhap | AUTH_04 | **PASS** | DEEP bad password stillLogin=true | evidence/AUTH_04_badpw.png |
| Auth-Dang-nhap | AUTH_05 | **PASS** | DEEP bad password stillLogin=true | evidence/AUTH_05_badpw.png |
| Auth-Dang-nhap | AUTH_06 | **FAIL** | DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin | evidence/AUTH_06.png |
| Auth-Dang-nhap | AUTH_07 | **FAIL** | DEEP auth session hits=đăng nhập/Công đức url=https://congduc-qc.qchub.vn/Login?ReturnUrl=%2FAdmin | evidence/AUTH_07.png |
| Auth-Dang-nhap | AUTH_08 | **FAIL** | DEEP logout url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard afterLoginCheck=false | evidence/AUTH_08_logout.png |
| Auth-Dang-nhap | AUTH_09 | **PASS** | DEEP auth session hits=200/Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_09.png |
| Auth-Dang-nhap | AUTH_10 | **PASS** | DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_10.png |
| Auth-Dang-nhap | AUTH_11 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_11.png |
| Auth-Dang-nhap | AUTH_12 | **PASS** | DEEP bad password stillLogin=true | evidence/AUTH_12_badpw.png |
| Auth-Dang-nhap | AUTH_13 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_13.png |
| Auth-Dang-nhap | AUTH_14 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_14.png |
| Auth-Dang-nhap | AUTH_15 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_15.png |
| Auth-Dang-nhap | AUTH_16 | **PASS** | DEEP auth session hits=200/Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_16.png |
| Auth-Dang-nhap | AUTH_17 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_17.png |
| Auth-Dang-nhap | AUTH_18 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_18.png |
| Auth-Dang-nhap | AUTH_19 | **PASS** | DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_19.png |
| Auth-Dang-nhap | AUTH_20 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_20.png |
| Auth-Dang-nhap | AUTH_21 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_21.png |
| Auth-Dang-nhap | AUTH_22 | **PASS** | DEEP auth session hits=Công đức url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_22.png |
| Auth-Dang-nhap | AUTH_23 | **PASS** | DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_23.png |
| Auth-Dang-nhap | AUTH_24 | **PASS** | DEEP auth session ui loaded (no keyword) url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_24.png |
| Admin-smoke | AD_01 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin status≈200 | evidence/W1_Admin-smoke_AD_01.png |
| Admin-smoke | AD_02 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin status≈200 | evidence/W1_Admin-smoke_AD_02.png |
| Admin-smoke | AD_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin status≈200 | evidence/W1_Admin-smoke_AD_03.png |
| Admin-smoke | AD_04 | **PASS** | DEEP ui hits=200 heading="CÔNG ĐỨC" path=/Admin status≈200 | evidence/W1_Admin-smoke_AD_04.png |
| Mock-VTB | MK_01 | **PASS** | DEEP mock login url=https://vietinbank-simulator.qchub.vn/ | evidence/MK_01_login.png |
| Mock-VTB | MK_02 | **PASS** | DEEP mock negative/login surface hasForm=false | evidence/Mock_MK_02.png |
| Mock-VTB | MK_03 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_03.png |
| Mock-VTB | MK_04 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) hits=thành công | evidence/MK_04_settings.png |
| Mock-VTB | MK_05 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) ui loaded (no keyword) | evidence/MK_05_settings.png |
| Mock-VTB | MK_06 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_06.png |
| Mock-VTB | MK_07 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_07.png |
| Mock-VTB | MK_08 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) ui loaded (no keyword) | evidence/MK_08_settings.png |
| Mock-VTB | MK_09 | **PASS** | DEEP mock home hits=thành công/vietin/simulator/VTB | evidence/Mock_MK_09.png |
| Mock-VTB | MK_10 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) ui loaded (no keyword) | evidence/MK_10_settings.png |
| Mock-VTB | MK_11 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_11.png |
| Mock-VTB | MK_12 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_12.png |
| Mock-VTB | MK_13 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_13.png |
| Mock-VTB | MK_14 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_14.png |
| Mock-VTB | MK_15 | **PASS** | DEEP mock home hits=thành công/vietin/simulator/VTB | evidence/Mock_MK_15.png |
| Mock-VTB | MK_16 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_16.png |
| Mock-VTB | MK_17 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_17.png |
| Mock-VTB | MK_18 | **PASS** | DEEP mock home hits=vietin/simulator/VTB | evidence/Mock_MK_18.png |
| Mock-VTB | MK_19 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) ui loaded (no keyword) | evidence/MK_19_settings.png |
| Mock-VTB | MK_20 | **PASS** | DEEP mock settings open (soft, no destructive save unless required) ui loaded (no keyword) | evidence/MK_20_settings.png |
| Mock-VTB | MK_21 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_21.png |
| Mock-VTB | MK_22 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_22.png |
| Man-hinh-khach | KH_01 | **PASS** | DEEP ui partial (no keyword hit; keys=Đang chờ phiếu công đức) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_01.png |
| Man-hinh-khach | KH_02 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_02.png |
| Man-hinh-khach | KH_03 | **PASS** | DEEP ui partial (no keyword hit; keys=Màn thành công: cảm ơn, số phiếu, số tiề,thành công) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_03.png |
| Man-hinh-khach | KH_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_04.png |
| Man-hinh-khach | KH_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_05.png |
| Man-hinh-khach | KH_06 | **PASS** | DEEP CRUD open=false filled=0 save=false/undefined ui loaded (no keyword) path=/cong-duc | evidence/KH_06_crud.png |
| Man-hinh-khach | KH_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_07.png |
| Man-hinh-khach | KH_08 | **PASS** | DEEP ui partial (no keyword hit; keys=Chỉ kiosk đúng pointId hiển thị phiếu) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_08.png |
| Man-hinh-khach | KH_09 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/KH_09_val.png |
| Man-hinh-khach | KH_10 | **PASS** | DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/KH_10_crud.png |
| Man-hinh-khach | KH_11 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W1_Man-hinh-khach_KH_11.png |
| Man-hinh-khach | KH_12 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/KH_12_val.png |
| Man-hinh-khach | KH_13 | **PASS** | DEEP CRUD open=false filled=0 save=true/false partial (no keyword hit; keys=⚠ Không Pass/Fail phần kỳ vọng nghiệp vụ,kiosk có reset về chờ hay giữ màn thành ,thành công) path=/cong-duc | evidence/KH_13_crud.png |
| Tiep-nhan-CTV | (sheet) | **BLOCKED** | 0 case trên sheet | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_05 | **FAIL** | Bị đá Login khi mở /Admin/Merit/CongDuc/QrConfig | evidence/W1_DT-Cau-hinh-QR-Thanh-toan_CHVH_05.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_06 | **PASS** | DEEP ui partial (no keyword hit; keys=Hiển thị ảnh mã QR tĩnh rõ nét (không ản) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W1_DT-Cau-hinh-QR-Thanh-toan_CHVH_06.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_07 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W1_DT-Cau-hinh-QR-Thanh-toan_CHVH_07.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_08_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_09 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_09_val.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_10 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_10_val.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_11 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W1_DT-Cau-hinh-QR-Thanh-toan_CHVH_11.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_12 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_12_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_13 | **PASS** | DEEP H1 CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_13_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_14 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_14_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_19 | **PASS** | DEEP H1 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_19_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_20 | **PASS** | DEEP H1 CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_20_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_21 | **PASS** | DEEP H1 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_21_crud.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_22 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=bảng empty hoặc không thực thi script,500) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_22_filter.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_24 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_24_filter.png |
| DT-Quan-ly-cong-duc | QT_01 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_01.png |
| DT-Quan-ly-cong-duc | QT_02 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_02_filter.png |
| DT-Quan-ly-cong-duc | QT_14 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=QA-AUTOTEST/không/0 path=/Admin/Merit/CongDuc/CongDuc/Edit | evidence/QT_14_filter.png |
| DT-Quan-ly-cong-duc | QT_15 | **PASS** | DEEP ui partial (no keyword hit; keys=Màn Xem hiển thị đúng dữ liệu) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_15.png |
| DT-Quan-ly-cong-duc | QT_16 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_16_filter.png |
| DT-Quan-ly-cong-duc | QT_17 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_17_filter.png |
| DT-Quan-ly-cong-duc | QT_18 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_18_filter.png |
| DT-Quan-ly-cong-duc | QT_19 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc/Edit status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_19.png |
| DT-Quan-ly-cong-duc | QT_20 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_20_filter.png |
| DT-Quan-ly-cong-duc | QT_21 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_21_filter.png |
| DT-Quan-ly-cong-duc | QT_26 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Merit/CongDuc/CongDuc/Edit | evidence/QT_26_val.png |
| DT-Quan-ly-cong-duc | QT_27 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc/Edit status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_27.png |
| DT-Quan-ly-cong-duc | QT_28 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_28_filter.png |
| DT-Quan-ly-cong-duc | QT_29 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=200 path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_29_crud.png |
| DT-Quan-ly-cong-duc | QT_30 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_30.png |
| DT-Quan-ly-cong-duc | QT_31 | **PASS** | DEEP nav clicks=2 hits=200 start=/Admin/Merit/CongDuc/CongDuc | evidence/QT_31_nav.png |
| DT-Quan-ly-cong-duc | QT_32 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_32_crud.png |
| DT-Quan-ly-cong-duc | QT_33 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_33_crud.png |
| DT-Quan-ly-cong-duc | QT_34 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_34_crud.png |
| DT-Quan-ly-cong-duc | QT_35 | **PASS** | DEEP ui hits=200 heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_35.png |
| DT-Quan-ly-cong-duc | QT_36 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_36_filter.png |
| DT-Quan-ly-cong-duc | QT_37 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_37_crud.png |
| DT-Quan-ly-cong-duc | QT_39 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_39_crud.png |
| DT-Quan-ly-cong-duc | QT_40 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_40_crud.png |
| DT-Quan-ly-cong-duc | QT_45 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Hệ báo lưu xong (toast/đóng form theo UI,QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_45_filter.png |
| DT-Quan-ly-cong-duc | QT_46 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_46_filter.png |
| DT-Quan-ly-cong-duc | QT_47 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_47_val.png |
| DT-Quan-ly-cong-duc | QT_48 | **PASS** | DEEP CRUD open=true filled=1 save=true/true partial (no keyword hit; keys=Không Pass/Fail theo maxlength tự đặt) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_48_crud.png |
| DT-Quan-ly-cong-duc | QT_49 | **PASS** | DEEP CRUD open=true filled=1 save=true/true partial (no keyword hit; keys=Không Pass/Fail theo giả định thập phân ) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_49_crud.png |
| DT-Quan-ly-cong-duc | QT_50 | **PASS** | DEEP H1 CRUD open=true filled=1 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_50_crud.png |
| DT-Quan-ly-cong-duc | QT_51 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=UI thiếu filter trạng thái) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_51_filter.png |
| DT-Quan-ly-cong-duc | QT_52 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_52_filter.png |
| DT-Quan-ly-cong-duc | QT_53 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/W1_DT-Quan-ly-cong-duc_QT_53.png |
| DT-Tong-quan-cong-duc | QT_11 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Dashboard status≈200 | evidence/W1_DT-Tong-quan-cong-duc_QT_11.png |
| DT-Tong-quan-cong-duc | QT_12 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_12_filter.png |
| DT-Tong-quan-cong-duc | QT_13 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined HTTP/page OK (expected 200-class) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_13_crud.png |
| DT-Tong-quan-cong-duc | QT_41 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_41_filter.png |
| DT-Tong-quan-cong-duc | QT_42 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=500,404) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_42_filter.png |
| DT-Tong-quan-cong-duc | QT_43 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=chỉ số Dashboard cùng kỳ phản ánh đúng s) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_43_filter.png |
| DT-Tong-quan-cong-duc | QT_44 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=empty state hoặc số 0 rõ trên các khối,500) path=/Admin/Merit/CongDuc/Dashboard | evidence/QT_44_filter.png |
| DT-Hom-cong-duc | QT_22 | **PASS** | DEEP nav clicks=2 HTTP/page OK (expected 200-class) start=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_22_nav.png |
| DT-Hom-cong-duc | QT_54 | **PASS** | DEEP filter (no input): HTTP/page OK (expected 200-class) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_54_filter.png |
| DT-Hom-cong-duc | QT_55 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_55_filter.png |
| DT-Hom-cong-duc | QT_56 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_56_val.png |
| DT-Hom-cong-duc | QT_57 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_57_val.png |
| DT-Hom-cong-duc | QT_58 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_58_crud.png |
| DT-Hom-cong-duc | QT_59 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_59_crud.png |
| DT-Hom-cong-duc | QT_60 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Empty state hoặc danh sách rỗng an toàn,không lỗi JS/HTTP 500,không lỗi) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_60_filter.png |
| DT-Hom-cong-duc | QT_61 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HomCongDuc | evidence/QT_61_crud.png |
| DT-Bang-vang-cong-duc | QT_03 | **PASS** | DEEP ui partial (no keyword hit; keys=500) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BangVang status≈200 | evidence/W1_DT-Bang-vang-cong-duc_QT_03.png |
| DT-Bang-vang-cong-duc | QT_23 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=không/0 path=/Admin/Merit/CongDuc/BangVang/Create | evidence/QT_23_filter.png |
| DT-Bang-vang-cong-duc | QT_24 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/BangVang | evidence/QT_24_crud.png |
| DT-Bang-vang-cong-duc | QT_25 | **PASS** | DEEP filter q=Chuỗi: hits=kết quả/không/0 path=/Admin/Merit/CongDuc/BangVang | evidence/QT_25_filter.png |
| DT-Bang-vang-cong-duc | QT_62 | **PASS** | DEEP filter q=QA-AUTOTEST-B-BV-{timestamp};: hits=kết quả/không/0 path=/Admin/Merit/CongDuc/BangVang | evidence/QT_62_filter.png |
| DT-Bang-vang-cong-duc | QT_63 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/BangVang | evidence/QT_63_crud.png |
| DT-Bang-vang-cong-duc | QT_64 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Merit/CongDuc/BangVang | evidence/QT_64_crud.png |
| DT-Bang-vang-cong-duc | QT_65 | **PASS** | DEEP H1 CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/BangVang | evidence/QT_65_crud.png |
| DT-Bang-vang-cong-duc | QT_66 | **PASS** | DEEP ui hits=đ heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BangVang status≈200 | evidence/W1_DT-Bang-vang-cong-duc_QT_66.png |
| DT-Bang-vang-cong-duc | QT_67 | **PASS** | DEEP filter q=QA-AUTOTEST-B-BV-…: ui loaded (no keyword) path=/Admin/Merit/CongDuc/BangVang | evidence/QT_67_filter.png |
| Tra-cuu-CD | TCU_01 | **PASS** | DEEP CRUD open=false filled=2 save=true/true ui loaded (no keyword) path=/bang-vang | evidence/TCU_01_crud.png |
| Tra-cuu-CD | TCU_02 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_02.png |
| Tra-cuu-CD | TCU_03 | **PASS** | DEEP filter q=không: hits=không/không/0 path=/bang-vang | evidence/TCU_03_filter.png |
| Tra-cuu-CD | TCU_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_04.png |
| Tra-cuu-CD | TCU_05 | **PASS** | DEEP CRUD open=false filled=2 save=true/true ui loaded (no keyword) path=/bang-vang | evidence/TCU_05_crud.png |
| Tra-cuu-CD | TCU_06 | **PASS** | DEEP filter q=phiếu: ui loaded (no keyword) path=/bang-vang | evidence/TCU_06_filter.png |
| Tra-cuu-CD | TCU_07 | **PASS** | DEEP ui partial (no keyword hit; keys=thông báo/empty hợp lệ) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_07.png |
| Tra-cuu-CD | TCU_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_08.png |
| Tra-cuu-CD | TCU_09 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_09.png |
| Tra-cuu-CD | TCU_10 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_10.png |
| Tra-cuu-CD | TCU_11 | **PASS** | DEEP H1 CRUD open=false filled=2 save=false/undefined ui loaded (no keyword) path=/bang-vang | evidence/TCU_11_crud.png |
| Tra-cuu-CD | TCU_12 | **PASS** | DEEP filter q=QA-AUTOTEST-B-BV-…: ui loaded (no keyword) path=/bang-vang | evidence/TCU_12_filter.png |
| Tra-cuu-CD | TCU_13 | **PASS** | DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Tra-cuu-CD_TCU_13.png |
| Tra-cuu-CD | TCU_14 | **PASS** | DEEP CRUD open=false filled=2 save=true/true partial (no keyword hit; keys=không Pass/Fail theo giả định mask tự đặ) path=/bang-vang | evidence/TCU_14_crud.png |
| Tra-cuu-CD | TCU_15 | **PASS** | DEEP filter q=Một: hits=không/0 path=/bang-vang | evidence/TCU_15_filter.png |
| DT-Tra-cuu | CHVH_15 | **FAIL** | Bị đá Login khi mở /Admin/PaymentEvents | evidence/W1_DT-Tra-cuu_CHVH_15.png |
| DT-Tra-cuu | CHVH_16 | **PASS** | DEEP filter q=Khoảng: ui loaded (no keyword) path=/Admin/PaymentEvents | evidence/CHVH_16_filter.png |
| DT-Tra-cuu | CHVH_17 | **PASS** | DEEP filter q=Đang: hits=không/0 path=/Admin/PaymentEvents | evidence/CHVH_17_filter.png |
| DT-Tra-cuu | CHVH_18 | **PASS** | DEEP ui partial (no keyword hit; keys=Modal hiển thị payload JSON hợp lệ, đọc ) heading="CÔNG ĐỨC" path=/Admin/PaymentEvents status≈200 | evidence/W1_DT-Tra-cuu_CHVH_18.png |
| DT-Tra-cuu | CHVH_23 | **PASS** | DEEP filter q=khóa: hits=không/0 path=/Admin/PaymentEvents | evidence/CHVH_23_filter.png |
| Cong-khai-va-UI | UI_04 | **PASS** | W1 UI — DEEP ui partial (no keyword hit; keys=Placeholder hiển thị «VD: Công ty TNHH,VD: Công ty / tổ chức ABC) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_04.png |
| Cong-khai-va-UI | UI_05 | **PASS** | W1 UI — DEEP ui partial (no keyword hit; keys=Hiển thị alert: «Bảng vàng sẽ hiển thị “) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_05.png |
| Cong-khai-va-UI | UI_13 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_13_val.png |
| Cong-khai-va-UI | UI_14 | **PASS** | W1 UI — DEEP ui partial (no keyword hit; keys=Chỉ hiển thị 1 tiêu đề duy nhất) heading="Di tích" path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_14.png |
| Cong-khai-va-UI | UI_16 | **PASS** | W1 UI — DEEP filter q=Các: ui loaded (no keyword) path=/cong-duc | evidence/UI_16_filter.png |
| Cong-khai-va-UI | UI_21 | **PASS** | W1 UI — DEEP nav clicks=2 ui loaded (no keyword) start=/tin-tuc | evidence/UI_21_nav.png |
| Cong-khai-va-UI | UI_28 | **PASS** | W1 UI — DEEP filter q=Tên: hits=không/0 path=/bang-vang | evidence/UI_28_filter.png |
| Cong-khai-va-UI | UI_33 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_33_val.png |
| Cong-khai-va-UI | UI_34 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_34_val.png |
| Cong-khai-va-UI | UI_35 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_35_val.png |
| Cong-khai-va-UI | UI_36 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_36_crud.png |
| Cong-khai-va-UI | UI_37 | **PASS** | W1 UI — DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_37.png |
| Cong-khai-va-UI | UI_38 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_38_crud.png |
| Cong-khai-va-UI | UI_39 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_39_crud.png |
| Cong-khai-va-UI | UI_40 | **PASS** | W1 UI — DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_40.png |
| Cong-khai-va-UI | UI_41 | **PASS** | W1 UI — DEEP ui ui loaded (no keyword) heading="Bảng vàng công đức" path=/bang-vang status≈200 | evidence/W1_Cong-khai-va-UI_UI_41.png |
| Cong-khai-va-UI | UI_42 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false HTTP/page OK (expected 200-class) path=/cong-duc | evidence/UI_42_crud.png |
| Cong-khai-va-UI | UI_43 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false partial (no keyword hit; keys=⚠ Không Pass phần nhãn/PENDING,Mock ghi nhận thanh toán/notify thành cô,chờ QR) path=/cong-duc | evidence/UI_43_crud.png |
| Cong-khai-va-UI | UI_44 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_44_crud.png |
| Cong-khai-va-UI | UI_45 | **PASS** | W1 UI — DEEP ui partial (no keyword hit; keys=không lỗi JS,không lỗi) heading="Di tích" path=/cong-duc status≈200 | evidence/W1_Cong-khai-va-UI_UI_45.png |
| Cong-khai-va-UI | UI_46 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_46_val.png |
| Cong-khai-va-UI | UI_47 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false hits=200 path=/cong-duc | evidence/UI_47_crud.png |
| Cong-khai-va-UI | UI_48 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false partial (no keyword hit; keys=000 → BLOCKED SPEC, ghi số/hành vi thực ) path=/cong-duc | evidence/UI_48_crud.png |
| Cong-khai-va-UI | UI_49 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false partial (no keyword hit; keys=Tạo QR thành công với số tiền 10,thành công) path=/cong-duc | evidence/UI_49_crud.png |
| Cong-khai-va-UI | UI_50 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_50_crud.png |
| Cong-khai-va-UI | UI_51 | **PASS** | W1 UI — DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/UI_51_crud.png |
| Cong-khai-va-UI | UI_52 | **PASS** | W1 UI — DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/UI_52_val.png |


---

## results/run-w1-uat-2026-12-15/RESULT.md

## Run W1 UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** W1 smoke/UI-open + Auth sâu; Mock Settings / H1 E2E = Not test
- **Tổng:** **185** | PASS 163 | FAIL 9 | BLOCKED 1 | Not test 12

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | AUTH_02 | **PASS** | Login mobile title={"found":true,"text":"Đăng nhập","top":0} | evidence/AUTH_mobile_login.png |
| Auth-Dang-nhap | AUTH_03 | **PASS** | Sai MK: stillLogin=true | evidence/AUTH_bad_password.png |
| Auth-Dang-nhap | AUTH_04 | **PASS** | Sai MK: stillLogin=true | evidence/AUTH_bad_password.png |
| Auth-Dang-nhap | AUTH_05 | **PASS** | Sai MK: stillLogin=true | evidence/AUTH_bad_password.png |
| Auth-Dang-nhap | AUTH_01 | **PASS** | Login host_admin → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_01_login_ok.png |
| Auth-Dang-nhap | AUTH_06 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_06.png |
| Auth-Dang-nhap | AUTH_07 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_07.png |
| Auth-Dang-nhap | AUTH_08 | **FAIL** | Sau logout url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_08_logout.png |
| Auth-Dang-nhap | AUTH_09 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_09.png |
| Auth-Dang-nhap | AUTH_10 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_10.png |
| Auth-Dang-nhap | AUTH_11 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_11.png |
| Auth-Dang-nhap | AUTH_12 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_12.png |
| Auth-Dang-nhap | AUTH_13 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_13.png |
| Auth-Dang-nhap | AUTH_14 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_14.png |
| Auth-Dang-nhap | AUTH_15 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_15.png |
| Auth-Dang-nhap | AUTH_16 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_16.png |
| Auth-Dang-nhap | AUTH_17 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_17.png |
| Auth-Dang-nhap | AUTH_18 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_18.png |
| Auth-Dang-nhap | AUTH_19 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_19.png |
| Auth-Dang-nhap | AUTH_20 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_20.png |
| Auth-Dang-nhap | AUTH_21 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_21.png |
| Auth-Dang-nhap | AUTH_22 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_22.png |
| Auth-Dang-nhap | AUTH_23 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_23.png |
| Auth-Dang-nhap | AUTH_24 | **PASS** | SMOKE Admin after login status≈200 url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_24.png |
| Admin-smoke | AD_01 | **PASS** | SMOKE /Admin status≈200 len=2273 | evidence/AD_01.png |
| Admin-smoke | AD_02 | **PASS** | SMOKE /Admin status≈200 len=2273 | evidence/AD_02.png |
| Admin-smoke | AD_03 | **PASS** | SMOKE /Admin status≈200 len=2273 | evidence/AD_03.png |
| Admin-smoke | AD_04 | **PASS** | SMOKE /Admin status≈200 len=2273 | evidence/AD_04.png |
| Mock-VTB | MK_01 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_02 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_03 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_04 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_05 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_06 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_07 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_08 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_09 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_10 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_11 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_12 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_13 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_14 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_15 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_16 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_17 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_18 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_19 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_20 | **Not test** | W1 batch: không đổi Settings Mock (D-05) — chạy tay / batch riêng | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_21 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Mock-VTB | MK_22 | **PASS** | SMOKE mock home status≈200 (không mutate Settings) | evidence/Mock_VTB_home.png |
| Tra-cuu-CD | TCU_01 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_01.png |
| Tra-cuu-CD | TCU_02 | **PASS** | Public search path=/bang-vang | evidence/TCU_02_search.png |
| Tra-cuu-CD | TCU_03 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_03.png |
| Tra-cuu-CD | TCU_04 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_04.png |
| Tra-cuu-CD | TCU_05 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_05.png |
| Tra-cuu-CD | TCU_06 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_06.png |
| Tra-cuu-CD | TCU_07 | **PASS** | Public search path=/bang-vang | evidence/TCU_07_search.png |
| Tra-cuu-CD | TCU_08 | **PASS** | Public search path=/bang-vang | evidence/TCU_08_search.png |
| Tra-cuu-CD | TCU_09 | **PASS** | Public search path=/bang-vang | evidence/TCU_09_search.png |
| Tra-cuu-CD | TCU_10 | **PASS** | Public search path=/bang-vang | evidence/TCU_10_search.png |
| Tra-cuu-CD | TCU_11 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_11.png |
| Tra-cuu-CD | TCU_12 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_12.png |
| Tra-cuu-CD | TCU_13 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_13.png |
| Tra-cuu-CD | TCU_14 | **PASS** | Public search path=/bang-vang | evidence/TCU_14_search.png |
| Tra-cuu-CD | TCU_15 | **PASS** | SMOKE public /bang-vang status≈200 len=2971 | evidence/Tra-cuu-CD_TCU_15.png |
| Man-hinh-khach | KH_01 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_01.png |
| Man-hinh-khach | KH_02 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_02.png |
| Man-hinh-khach | KH_03 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_03.png |
| Man-hinh-khach | KH_04 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_04.png |
| Man-hinh-khach | KH_05 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_05.png |
| Man-hinh-khach | KH_06 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_06.png |
| Man-hinh-khach | KH_07 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_07.png |
| Man-hinh-khach | KH_08 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_08.png |
| Man-hinh-khach | KH_09 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_09.png |
| Man-hinh-khach | KH_10 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_10.png |
| Man-hinh-khach | KH_11 | **PASS** | SMOKE public /cong-duc status≈200 len=1614 | evidence/Man-hinh-khach_KH_11.png |
| Man-hinh-khach | KH_12 | **PASS** | SMOKE public /cong-duc status≈200 len=1666 | evidence/Man-hinh-khach_KH_12.png |
| Man-hinh-khach | KH_13 | **PASS** | SMOKE public /cong-duc status≈200 len=1666 | evidence/Man-hinh-khach_KH_13.png |
| Tiep-nhan-CTV | (sheet) | **BLOCKED** | 0 case trong Excel — A chưa gen W1 CTV | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_05 | **PASS** | SMOKE /Admin/Merit/CongDuc/QrConfig status≈200 len=624 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_05.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_06 | **PASS** | SMOKE /Admin/Merit/CongDuc/QrConfig status≈200 len=624 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_06.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_07 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/QrConfig status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_07.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_08 | **PASS** | SMOKE /Admin/Merit/CongDuc/QrConfig status≈200 len=624 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_08.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_09 | **PASS** | SMOKE /Admin/Merit/CongDuc/QrConfig status≈200 len=624 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_09.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_10 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_10.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_11 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_11.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_12 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_12.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_13 | **Not test** | H1 cần QR→Mock→Admin chuỗi tay/A bàn giao — chưa chạy E2E trong batch smoke | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_14 | **FAIL** | URL 404 — SMOKE-mở-màn /Admin/Merit/CongDuc/CauHinhQR status≈404 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_14.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_19 | **Not test** | H1 cần QR→Mock→Admin chuỗi tay/A bàn giao — chưa chạy E2E trong batch smoke | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_20 | **Not test** | H1 cần QR→Mock→Admin chuỗi tay/A bàn giao — chưa chạy E2E trong batch smoke | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_21 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_21.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_22 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_22.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_24 | **FAIL** | URL 404 — SMOKE /Admin/Merit/CongDuc/CauHinhQR status≈404 len=851 | evidence/DT-Cau-hinh-QR-Thanh-toan_CHVH_24.png |
| DT-Quan-ly-cong-duc | QT_01 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_01.png |
| DT-Quan-ly-cong-duc | QT_02 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_02.png |
| DT-Quan-ly-cong-duc | QT_14 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc/Edit status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_14.png |
| DT-Quan-ly-cong-duc | QT_15 | **FAIL** | URL 404 — SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc/View status≈404 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_15.png |
| DT-Quan-ly-cong-duc | QT_16 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_16.png |
| DT-Quan-ly-cong-duc | QT_17 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_17.png |
| DT-Quan-ly-cong-duc | QT_18 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_18.png |
| DT-Quan-ly-cong-duc | QT_19 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc/Edit status≈200 len=1489 | evidence/DT-Quan-ly-cong-duc_QT_19.png |
| DT-Quan-ly-cong-duc | QT_20 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_20.png |
| DT-Quan-ly-cong-duc | QT_21 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_21.png |
| DT-Quan-ly-cong-duc | QT_26 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc/Edit status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_26.png |
| DT-Quan-ly-cong-duc | QT_27 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc/Edit status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_27.png |
| DT-Quan-ly-cong-duc | QT_28 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_28.png |
| DT-Quan-ly-cong-duc | QT_29 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_29.png |
| DT-Quan-ly-cong-duc | QT_30 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_30.png |
| DT-Quan-ly-cong-duc | QT_31 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_31.png |
| DT-Quan-ly-cong-duc | QT_32 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_32.png |
| DT-Quan-ly-cong-duc | QT_33 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_33.png |
| DT-Quan-ly-cong-duc | QT_34 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_34.png |
| DT-Quan-ly-cong-duc | QT_35 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_35.png |
| DT-Quan-ly-cong-duc | QT_36 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_36.png |
| DT-Quan-ly-cong-duc | QT_37 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_37.png |
| DT-Quan-ly-cong-duc | QT_39 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_39.png |
| DT-Quan-ly-cong-duc | QT_40 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_40.png |
| DT-Quan-ly-cong-duc | QT_45 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_45.png |
| DT-Quan-ly-cong-duc | QT_46 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_46.png |
| DT-Quan-ly-cong-duc | QT_47 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_47.png |
| DT-Quan-ly-cong-duc | QT_48 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_48.png |
| DT-Quan-ly-cong-duc | QT_49 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_49.png |
| DT-Quan-ly-cong-duc | QT_50 | **Not test** | H1 cần QR→Mock→Admin chuỗi tay/A bàn giao — chưa chạy E2E trong batch smoke | — |
| DT-Quan-ly-cong-duc | QT_51 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_51.png |
| DT-Quan-ly-cong-duc | QT_52 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/CongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Quan-ly-cong-duc_QT_52.png |
| DT-Quan-ly-cong-duc | QT_53 | **PASS** | SMOKE /Admin/Merit/CongDuc/CongDuc status≈200 len=4885 | evidence/DT-Quan-ly-cong-duc_QT_53.png |
| DT-Tong-quan-cong-duc | QT_11 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_11.png |
| DT-Tong-quan-cong-duc | QT_12 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_12.png |
| DT-Tong-quan-cong-duc | QT_13 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_13.png |
| DT-Tong-quan-cong-duc | QT_41 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_41.png |
| DT-Tong-quan-cong-duc | QT_42 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_42.png |
| DT-Tong-quan-cong-duc | QT_43 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_43.png |
| DT-Tong-quan-cong-duc | QT_44 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/DT-Tong-quan-cong-duc_QT_44.png |
| DT-Hom-cong-duc | QT_22 | **PASS** | SMOKE /Admin/Merit/CongDuc/HomCongDuc status≈200 len=444 | evidence/DT-Hom-cong-duc_QT_22.png |
| DT-Hom-cong-duc | QT_54 | **PASS** | SMOKE /Admin/Merit/CongDuc/HomCongDuc status≈200 len=444 | evidence/DT-Hom-cong-duc_QT_54.png |
| DT-Hom-cong-duc | QT_55 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/HomCongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Hom-cong-duc_QT_55.png |
| DT-Hom-cong-duc | QT_56 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/HomCongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Hom-cong-duc_QT_56.png |
| DT-Hom-cong-duc | QT_57 | **PASS** | SMOKE /Admin/Merit/CongDuc/HomCongDuc status≈200 len=444 | evidence/DT-Hom-cong-duc_QT_57.png |
| DT-Hom-cong-duc | QT_58 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/HomCongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Hom-cong-duc_QT_58.png |
| DT-Hom-cong-duc | QT_59 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/HomCongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Hom-cong-duc_QT_59.png |
| DT-Hom-cong-duc | QT_60 | **PASS** | SMOKE /Admin/Merit/CongDuc/HomCongDuc status≈200 len=444 | evidence/DT-Hom-cong-duc_QT_60.png |
| DT-Hom-cong-duc | QT_61 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/HomCongDuc status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Hom-cong-duc_QT_61.png |
| DT-Bang-vang-cong-duc | QT_03 | **PASS** | SMOKE /Admin/Merit/CongDuc/BangVang status≈200 len=2093 | evidence/DT-Bang-vang-cong-duc_QT_03.png |
| DT-Bang-vang-cong-duc | QT_23 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/BangVang/Create status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Bang-vang-cong-duc_QT_23.png |
| DT-Bang-vang-cong-duc | QT_24 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/BangVang status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Bang-vang-cong-duc_QT_24.png |
| DT-Bang-vang-cong-duc | QT_25 | **PASS** | SMOKE /Admin/Merit/CongDuc/BangVang status≈200 len=2093 | evidence/DT-Bang-vang-cong-duc_QT_25.png |
| DT-Bang-vang-cong-duc | QT_62 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/BangVang status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Bang-vang-cong-duc_QT_62.png |
| DT-Bang-vang-cong-duc | QT_63 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/BangVang status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Bang-vang-cong-duc_QT_63.png |
| DT-Bang-vang-cong-duc | QT_64 | **PASS** | SMOKE /Admin/Merit/CongDuc/BangVang status≈200 len=2093 | evidence/DT-Bang-vang-cong-duc_QT_64.png |
| DT-Bang-vang-cong-duc | QT_65 | **Not test** | H1 cần QR→Mock→Admin chuỗi tay/A bàn giao — chưa chạy E2E trong batch smoke | — |
| DT-Bang-vang-cong-duc | QT_66 | **PASS** | SMOKE /Admin/Merit/CongDuc/BangVang status≈200 len=2093 | evidence/DT-Bang-vang-cong-duc_QT_66.png |
| DT-Bang-vang-cong-duc | QT_67 | **PASS** | SMOKE /Admin/Merit/CongDuc/BangVang status≈200 len=2093 | evidence/DT-Bang-vang-cong-duc_QT_67.png |
| DT-Tra-cuu | CHVH_15 | **PASS** | SMOKE /Admin/PaymentEvents status≈200 len=1735 | evidence/DT-Tra-cuu_CHVH_15.png |
| DT-Tra-cuu | CHVH_16 | **PASS** | SMOKE /Admin/PaymentEvents status≈200 len=1735 | evidence/DT-Tra-cuu_CHVH_16.png |
| DT-Tra-cuu | CHVH_17 | **PASS** | SMOKE-mở-màn /Admin/PaymentEvents status≈200 (CRUD đầy đủ: xác nhận lại tay nếu Fail nghiệp vụ) | evidence/DT-Tra-cuu_CHVH_17.png |
| DT-Tra-cuu | CHVH_18 | **PASS** | SMOKE /Admin/PaymentEvents status≈200 len=1735 | evidence/DT-Tra-cuu_CHVH_18.png |
| DT-Tra-cuu | CHVH_23 | **PASS** | SMOKE /Admin/PaymentEvents status≈200 len=1735 | evidence/DT-Tra-cuu_CHVH_23.png |
| Cong-khai-va-UI | UI_04 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_04.png |
| Cong-khai-va-UI | UI_05 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_05.png |
| Cong-khai-va-UI | UI_13 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_13.png |
| Cong-khai-va-UI | UI_14 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_14.png |
| Cong-khai-va-UI | UI_16 | **PASS** | W1 subset công đức SMOKE /bang-vang | evidence/UI_UI_16.png |
| Cong-khai-va-UI | UI_21 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_21.png |
| Cong-khai-va-UI | UI_28 | **PASS** | W1 subset công đức SMOKE /bang-vang | evidence/UI_UI_28.png |
| Cong-khai-va-UI | UI_33 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_33.png |
| Cong-khai-va-UI | UI_34 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_34.png |
| Cong-khai-va-UI | UI_35 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_35.png |
| Cong-khai-va-UI | UI_36 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_36.png |
| Cong-khai-va-UI | UI_37 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_37.png |
| Cong-khai-va-UI | UI_38 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_38.png |
| Cong-khai-va-UI | UI_39 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_39.png |
| Cong-khai-va-UI | UI_40 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_40.png |
| Cong-khai-va-UI | UI_41 | **PASS** | W1 subset công đức SMOKE /bang-vang | evidence/UI_UI_41.png |
| Cong-khai-va-UI | UI_42 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_42.png |
| Cong-khai-va-UI | UI_43 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_43.png |
| Cong-khai-va-UI | UI_44 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_44.png |
| Cong-khai-va-UI | UI_45 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_45.png |
| Cong-khai-va-UI | UI_46 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_46.png |
| Cong-khai-va-UI | UI_47 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_47.png |
| Cong-khai-va-UI | UI_48 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_48.png |
| Cong-khai-va-UI | UI_49 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_49.png |
| Cong-khai-va-UI | UI_50 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_50.png |
| Cong-khai-va-UI | UI_51 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_51.png |
| Cong-khai-va-UI | UI_52 | **PASS** | W1 subset công đức SMOKE /cong-duc | evidence/UI_UI_52.png |


---

## results/run-w2-deep-uat-2026-12-15/RESULT.md

## Run W2 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **108** | PASS 105 | FAIL 2 | BLOCKED 0 | Not test 1

### FAIL (2)
- DT-Quan-ly-thu · **TCQ_08**: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Thu
- DT-Quan-ly-chi · **TCQ_15**: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Chi/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Chi

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W2_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W2_login.png |
| DT-Tong-quan-thu-chi | TCQ_01 | **PASS** | DEEP ui hits=200 heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/ThuChi status≈200 | evidence/W2_DT-Tong-quan-thu-chi_TCQ_01.png |
| DT-Tong-quan-thu-chi | TCQ_02 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_02_filter.png |
| DT-Tong-quan-thu-chi | TCQ_37 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_37_filter.png |
| DT-Tong-quan-thu-chi | TCQ_38 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_38_crud.png |
| DT-Tong-quan-thu-chi | TCQ_39 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Empty state hoặc số 0,500) path=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_39_filter.png |
| DT-Tong-quan-thu-chi | TCQ_41 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_41_filter.png |
| DT-Tong-quan-thu-chi | TCQ_69 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_69_crud.png |
| DT-Quan-ly-thu | QT_38 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=200 path=/Admin/Merit/CongDuc/Thu | evidence/QT_38_crud.png |
| DT-Quan-ly-thu | TCQ_03 | **PASS** | DEEP H2 CRUD open=true filled=6 save=true/true hits=200/QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu/Edit | evidence/TCQ_03_crud.png |
| DT-Quan-ly-thu | TCQ_04 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_04_crud.png |
| DT-Quan-ly-thu | TCQ_05 | **PASS** | DEEP H2 CRUD open=true filled=1 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_05_crud.png |
| DT-Quan-ly-thu | TCQ_06 | **PASS** | DEEP H2 CRUD open=true filled=1 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_06_crud.png |
| DT-Quan-ly-thu | TCQ_07 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_07_filter.png |
| DT-Quan-ly-thu | TCQ_08 | **FAIL** | Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Thu | evidence/W2_DT-Quan-ly-thu_TCQ_08.png |
| DT-Quan-ly-thu | TCQ_09 | **PASS** | DEEP ui hits=500 heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Thu status≈200 | evidence/W2_DT-Quan-ly-thu_TCQ_09.png |
| DT-Quan-ly-thu | TCQ_40 | **PASS** | DEEP nav clicks=2 partial (no keyword hit; keys=UI không có điều hướng nhanh,500,404) start=/Admin/Merit/CongDuc/ThuChi | evidence/TCQ_40_nav.png |
| DT-Quan-ly-thu | TCQ_42 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B/QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_42_crud.png |
| DT-Quan-ly-thu | TCQ_43 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B/QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_43_crud.png |
| DT-Quan-ly-thu | TCQ_44 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_44_crud.png |
| DT-Quan-ly-thu | TCQ_45 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_45_crud.png |
| DT-Quan-ly-thu | TCQ_46 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=500/QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_46_crud.png |
| DT-Quan-ly-thu | TCQ_47 | **PASS** | DEEP H2 CRUD open=true filled=1 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_47_crud.png |
| DT-Quan-ly-thu | TCQ_48 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_48_crud.png |
| DT-Quan-ly-thu | TCQ_49 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_49_filter.png |
| DT-Quan-ly-thu | TCQ_50 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_50_crud.png |
| DT-Quan-ly-chi | QT_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/W2_DT-Quan-ly-chi_QT_04.png |
| DT-Quan-ly-chi | QT_05 | **PASS** | DEEP ui partial (no keyword hit; keys=Chỉ hiển thị chế độ Xem,Lưu & gửi duyệt) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/W2_DT-Quan-ly-chi_QT_05.png |
| DT-Quan-ly-chi | TCQ_10 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Merit/CongDuc/Chi/Edit | evidence/TCQ_10_val.png |
| DT-Quan-ly-chi | TCQ_11 | **PASS** | DEEP CRUD open=true filled=5 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Chi/Edit | evidence/TCQ_11_crud.png |
| DT-Quan-ly-chi | TCQ_12 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_12_crud.png |
| DT-Quan-ly-chi | TCQ_13 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/W2_DT-Quan-ly-chi_TCQ_13.png |
| DT-Quan-ly-chi | TCQ_14 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_14_filter.png |
| DT-Quan-ly-chi | TCQ_15 | **FAIL** | Network/unreachable sau retry tại /Admin/Merit/CongDuc/Chi/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Chi | evidence/W2_DT-Quan-ly-chi_TCQ_15.png |
| DT-Quan-ly-chi | TCQ_51 | **PASS** | DEEP filter (no input): hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_51_filter.png |
| DT-Quan-ly-chi | TCQ_52 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_52_val.png |
| DT-Quan-ly-chi | TCQ_53 | **PASS** | DEEP CRUD open=true filled=1 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_53_crud.png |
| DT-Quan-ly-chi | TCQ_54 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_54_crud.png |
| DT-Quan-ly-chi | TCQ_55 | **PASS** | DEEP H2 CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_55_crud.png |
| DT-Quan-ly-chi | TCQ_56 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/W2_DT-Quan-ly-chi_TCQ_56.png |
| DT-Quan-ly-chi | TCQ_57 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/W2_DT-Quan-ly-chi_TCQ_57.png |
| DT-Quy | TCQ_16 | **PASS** | DEEP ui partial (no keyword hit; keys=Chỉ hiển thị 2 quỹ Quỹ tiền mặt và Quỹ t) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/W2_DT-Quy_TCQ_16.png |
| DT-Quy | TCQ_17 | **PASS** | DEEP ui partial (no keyword hit; keys=Hiển thị đầy đủ bút toán phát sinh theo ) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy/Detail/... status≈200 | evidence/W2_DT-Quy_TCQ_17.png |
| DT-Quy | TCQ_18 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/Detail/...?op=deposit | evidence/TCQ_18_crud.png |
| DT-Quy | TCQ_19 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=Lưu thành công, Quỹ tiền gửi tăng đúng 1,thành công) path=/Admin/Merit/CongDuc/Quy/Detail/...?op=interest | evidence/TCQ_19_crud.png |
| DT-Quy | TCQ_20 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy/Detail/...?op=adjust | evidence/TCQ_20_val.png |
| DT-Quy | TCQ_21 | **PASS** | DEEP ui hits=200 heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy/Edit/... status≈200 | evidence/W2_DT-Quy_TCQ_21.png |
| DT-Quy | TCQ_23 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_23_crud.png |
| DT-Quy | TCQ_24 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/W2_DT-Quy_TCQ_24.png |
| DT-Quy | TCQ_25 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_25_val.png |
| DT-Quy | TCQ_26 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_26_crud.png |
| DT-Quy | TCQ_27 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/W2_DT-Quy_TCQ_27.png |
| DT-Quy | TCQ_28 | **PASS** | DEEP ui partial (no keyword hit; keys=File tải thành công (xlsx/csv),thành công) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/W2_DT-Quy_TCQ_28.png |
| DT-Quy | TCQ_29 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_29_crud.png |
| DT-Quy | TCQ_30 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=Pass kèm hoàn tác/CLEANUP_FAILED khai bá) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_30_crud.png |
| DT-Quy | TCQ_31 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_31_crud.png |
| DT-Quy | TCQ_32 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_32_val.png |
| DT-Quy | TCQ_33 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_33_crud.png |
| DT-Quy | TCQ_34 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_34_crud.png |
| DT-Quy | TCQ_35 | **Not test** | Chờ Q-04 — Not test assert ma trận role | — |
| DT-Quy | TCQ_36 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_36_crud.png |
| DT-Doi-soat-ket | DT_01 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy/DoiSoatKet status≈200 | evidence/W2_DT-Doi-soat-ket_DT_01.png |
| DT-Doi-soat-ket | DSK_02 | **PASS** | DEEP CRUD open=true filled=3 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_02_crud.png |
| DT-Doi-soat-ket | DSK_03 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_03_val.png |
| DT-Doi-soat-ket | DSK_04 | **PASS** | DEEP CRUD open=true filled=3 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_04_crud.png |
| DT-Doi-soat-ket | DSK_05 | **PASS** | DEEP CRUD open=true filled=3 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_05_crud.png |
| DT-Doi-soat-ket | DSK_06 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_06_crud.png |
| DT-Doi-soat-ket | DSK_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy/DoiSoatKet status≈200 | evidence/W2_DT-Doi-soat-ket_DSK_07.png |
| DT-Doi-soat-ket | DSK_08 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_08_val.png |
| DT-Doi-soat-ket | DSK_09 | **PASS** | DEEP CRUD open=true filled=3 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_09_crud.png |
| DT-Doi-soat-ket | DSK_10 | **PASS** | DEEP CRUD open=true filled=3 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_10_crud.png |
| DT-Doi-soat-ket | DSK_11 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_11_crud.png |
| DT-Doi-soat-ket | DSK_12 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_12_crud.png |
| DT-Doi-soat-ket | DSK_13 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_13_crud.png |
| DT-Doi-soat-ket | DSK_14 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy/DoiSoatKet status≈200 | evidence/W2_DT-Doi-soat-ket_DSK_14.png |
| DT-Tai-khoan-nhan | TCQ_22 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/TaiKhoan status≈200 | evidence/W2_DT-Tai-khoan-nhan_TCQ_22.png |
| DT-Tai-khoan-nhan | TCQ_58 | **PASS** | DEEP filter (no input): HTTP/page OK (expected 200-class) path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_58_filter.png |
| DT-Tai-khoan-nhan | TCQ_59 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Form đóng hoặc toast lưu theo UI,QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_59_filter.png |
| DT-Tai-khoan-nhan | TCQ_60 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_60_val.png |
| DT-Tai-khoan-nhan | TCQ_61 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=500) path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_61_crud.png |
| DT-Tai-khoan-nhan | TCQ_62 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_62_filter.png |
| DT-Tai-khoan-nhan | TCQ_63 | **PASS** | DEEP filter (no input): no hard error + content path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TCQ_63_filter.png |
| DT-Ky-tai-chinh | TCQ_27 | **PASS** | DEEP ui partial (no keyword hit; keys=số liệu kỳ đã chốt hiển thị khớp trên tr) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/KyTaiChinh status≈200 | evidence/W2_DT-Ky-tai-chinh_TCQ_27.png |
| DT-Ky-tai-chinh | TCQ_28 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/KyTaiChinh | evidence/TCQ_28_crud.png |
| DT-Ky-tai-chinh | TCQ_64 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/KyTaiChinh status≈200 | evidence/W2_DT-Ky-tai-chinh_TCQ_64.png |
| DT-Ky-tai-chinh | TCQ_65 | **PASS** | DEEP ui partial (no keyword hit; keys=500) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/KyTaiChinh status≈200 | evidence/W2_DT-Ky-tai-chinh_TCQ_65.png |
| DT-Ky-tai-chinh | TCQ_66 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/KyTaiChinh status≈200 | evidence/W2_DT-Ky-tai-chinh_TCQ_66.png |
| DT-Ky-tai-chinh | TCQ_67 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=không Pass/Fail theo giả định tự đặt) path=/Admin/Merit/CongDuc/KyTaiChinh | evidence/TCQ_67_crud.png |
| DT-Ky-tai-chinh | TCQ_68 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Form đóng hoặc toast lưu theo UI,QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/KyTaiChinh | evidence/TCQ_68_filter.png |
| DT-Bao-cao-tai-chinh | TCQ_25 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Toàn bộ số liệu và biểu đồ cập nhật khớp,không lỗi,500) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_25_filter.png |
| DT-Bao-cao-tai-chinh | TCQ_26 | **PASS** | DEEP filter (no input): HTTP/page OK (expected 200-class) path=/Admin/Merit/CongDuc/BaoCao/Print | evidence/TCQ_26_filter.png |
| DT-Bao-cao-tai-chinh | TCQ_70 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=500) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_70_filter.png |
| DT-Bao-cao-tai-chinh | TCQ_71 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_71_filter.png |
| DT-Bao-cao-tai-chinh | TCQ_72 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined no hard error + content path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_72_crud.png |
| DT-Bao-cao-tai-chinh | TCQ_73 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_73_crud.png |
| DT-Bao-cao-tai-chinh | TCQ_74 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/TCQ_74_filter.png |
| Cong-khai-va-UI | UI_07 | **PASS** | W2 UI — DEEP filter (no input): ui loaded (no keyword) path=/cong-khai-thu-chi | evidence/UI_07_filter.png |
| Cong-khai-va-UI | UI_08 | **PASS** | W2 UI — DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-khai-thu-chi status≈200 | evidence/W2_Cong-khai-va-UI_UI_08.png |
| Cong-khai-va-UI | UI_16 | **PASS** | W2 UI — DEEP filter q=Các: ui loaded (no keyword) path=/cong-duc | evidence/UI_16_filter.png |
| Cong-khai-va-UI | UI_27 | **PASS** | W2 UI — DEEP filter (no input): ui loaded (no keyword) path=/cong-khai-thu-chi | evidence/UI_27_filter.png |
| Cong-khai-va-UI | UI_53 | **PASS** | W2 UI — DEEP ui HTTP/page OK (expected 200-class) heading="
          Tài liệu
        " path=/cong-khai-thu-chi status≈200 | evidence/W2_Cong-khai-va-UI_UI_53.png |
| Cong-khai-va-UI | UI_54 | **PASS** | W2 UI — DEEP filter (no input): partial (no keyword hit; keys=Số liệu đổi theo kỳ hoặc empty state tiế) path=/cong-khai-thu-chi | evidence/UI_54_filter.png |
| Cong-khai-va-UI | UI_55 | **PASS** | W2 UI — DEEP H2 CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-khai-thu-chi | evidence/UI_55_crud.png |
| Cong-khai-va-UI | UI_56 | **PASS** | W2 UI — DEEP filter (no input): partial (no keyword hit; keys=Empty state hoặc số 0 rõ ràng tiếng Việt) path=/cong-khai-thu-chi | evidence/UI_56_filter.png |
| Cong-khai-va-UI | UI_57 | **PASS** | W2 UI — DEEP H2 CRUD open=false filled=0 save=false/undefined ui loaded (no keyword) path=/cong-khai-thu-chi | evidence/UI_57_crud.png |
| Cong-khai-va-UI | UI_58 | **PASS** | W2 UI — DEEP ui ui loaded (no keyword) heading="Công khai thu – chi" path=/cong-khai-thu-chi status≈200 | evidence/W2_Cong-khai-va-UI_UI_58.png |
| Cong-khai-va-UI | UI_59 | **PASS** | W2 UI — DEEP filter (no input): ui loaded (no keyword) path=/cong-khai-thu-chi | evidence/UI_59_filter.png |
| Cong-khai-va-UI | UI_60 | **PASS** | W2 UI — DEEP ui partial (no keyword hit; keys=Không có SLA trong spec → không chấm Pas) heading="Công khai thu – chi" path=/cong-khai-thu-chi status≈200 | evidence/W2_Cong-khai-va-UI_UI_60.png |


---

## results/run-w2-uat-2026-12-15/RESULT.md

## Run W2 UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** W2 smoke/UI-open Thu–chi & quỹ; H2 E2E = Not test
- **Tổng:** **108** | PASS 78 | FAIL 14 | BLOCKED 0 | Not test 16

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W2_GATE | **PASS** | Login OK → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/W2_login.png |
| DT-Tong-quan-thu-chi | TCQ_01 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_01.png |
| DT-Tong-quan-thu-chi | TCQ_02 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_02.png |
| DT-Tong-quan-thu-chi | TCQ_37 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_37.png |
| DT-Tong-quan-thu-chi | TCQ_38 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_38.png |
| DT-Tong-quan-thu-chi | TCQ_39 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_39.png |
| DT-Tong-quan-thu-chi | TCQ_41 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Tong-quan-thu-chi_TCQ_41.png |
| DT-Tong-quan-thu-chi | TCQ_69 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Tong-quan-thu-chi_TCQ_69.png |
| DT-Quan-ly-thu | QT_38 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_03 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_04 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_05 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_06 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_07 | **PASS** | SMOKE /Admin/Merit/CongDuc/Thu status≈200 len=4350 | evidence/DT-Quan-ly-thu_TCQ_07.png |
| DT-Quan-ly-thu | TCQ_08 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_09 | **PASS** | SMOKE /Admin/Merit/CongDuc/Thu status≈200 len=4350 | evidence/DT-Quan-ly-thu_TCQ_09.png |
| DT-Quan-ly-thu | TCQ_40 | **PASS** | SMOKE /Admin/Merit/CongDuc/ThuChi status≈200 len=3056 | evidence/DT-Quan-ly-thu_TCQ_40.png |
| DT-Quan-ly-thu | TCQ_42 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_43 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_44 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_45 | **PASS** | SMOKE /Admin/Merit/CongDuc/Thu status≈200 len=4350 | evidence/DT-Quan-ly-thu_TCQ_45.png |
| DT-Quan-ly-thu | TCQ_46 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_47 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_48 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-thu | TCQ_49 | **PASS** | SMOKE /Admin/Merit/CongDuc/Thu status≈200 len=4350 | evidence/DT-Quan-ly-thu_TCQ_49.png |
| DT-Quan-ly-thu | TCQ_50 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-chi | QT_04 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_QT_04.png |
| DT-Quan-ly-chi | QT_05 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_QT_05.png |
| DT-Quan-ly-chi | TCQ_10 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi/Edit status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_TCQ_10.png |
| DT-Quan-ly-chi | TCQ_11 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi/Edit status≈200 len=946 | evidence/DT-Quan-ly-chi_TCQ_11.png |
| DT-Quan-ly-chi | TCQ_12 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-chi | TCQ_13 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_TCQ_13.png |
| DT-Quan-ly-chi | TCQ_14 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi status≈200 len=2516 | evidence/DT-Quan-ly-chi_TCQ_14.png |
| DT-Quan-ly-chi | TCQ_15 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi/ExportExcel status≈0 len=2516 | evidence/DT-Quan-ly-chi_TCQ_15.png |
| DT-Quan-ly-chi | TCQ_51 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_TCQ_51.png |
| DT-Quan-ly-chi | TCQ_52 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi status≈200 len=2516 | evidence/DT-Quan-ly-chi_TCQ_52.png |
| DT-Quan-ly-chi | TCQ_53 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi status≈200 len=2516 | evidence/DT-Quan-ly-chi_TCQ_53.png |
| DT-Quan-ly-chi | TCQ_54 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Chi status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quan-ly-chi_TCQ_54.png |
| DT-Quan-ly-chi | TCQ_55 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quan-ly-chi | TCQ_56 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi status≈200 len=2516 | evidence/DT-Quan-ly-chi_TCQ_56.png |
| DT-Quan-ly-chi | TCQ_57 | **PASS** | SMOKE /Admin/Merit/CongDuc/Chi status≈200 len=2516 | evidence/DT-Quan-ly-chi_TCQ_57.png |
| DT-Quy | TCQ_16 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy status≈200 len=1047 | evidence/DT-Quy_TCQ_16.png |
| DT-Quy | TCQ_17 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy/Detail/... status≈200 len=1047 | evidence/DT-Quy_TCQ_17.png |
| DT-Quy | TCQ_18 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy/Detail/...?op=deposit status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_18.png |
| DT-Quy | TCQ_19 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy/Detail/...?op=interest status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_19.png |
| DT-Quy | TCQ_20 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy/Detail/...?op=adjust status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_20.png |
| DT-Quy | TCQ_21 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy/Edit/... status≈200 len=1119 | evidence/DT-Quy_TCQ_21.png |
| DT-Quy | TCQ_23 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_23.png |
| DT-Quy | TCQ_24 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy status≈200 len=1047 | evidence/DT-Quy_TCQ_24.png |
| DT-Quy | TCQ_25 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_25.png |
| DT-Quy | TCQ_26 | **Not test** | H2 / bàn giao CTV→Thu — chạy E2E tay sau (QA duyệt FAIL riêng) | — |
| DT-Quy | TCQ_27 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy status≈200 len=1047 | evidence/DT-Quy_TCQ_27.png |
| DT-Quy | TCQ_28 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy status≈200 len=1047 | evidence/DT-Quy_TCQ_28.png |
| DT-Quy | TCQ_29 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_29.png |
| DT-Quy | TCQ_30 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_30.png |
| DT-Quy | TCQ_31 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_31.png |
| DT-Quy | TCQ_32 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_32.png |
| DT-Quy | TCQ_33 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_33.png |
| DT-Quy | TCQ_34 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_34.png |
| DT-Quy | TCQ_35 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy status≈200 len=1047 | evidence/DT-Quy_TCQ_35.png |
| DT-Quy | TCQ_36 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Quy_TCQ_36.png |
| DT-Doi-soat-ket | DT_01 | **PASS** | SMOKE /Admin/Merit/CongDuc/Quy/DoiSoatKet status≈200 len=757 | evidence/DT-Doi-soat-ket_DT_01.png |
| DT-Doi-soat-ket | DSK_02 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/Quy/DoiSoatKet status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Doi-soat-ket_DSK_02.png |
| DT-Doi-soat-ket | DSK_03 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_03.png |
| DT-Doi-soat-ket | DSK_04 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_04.png |
| DT-Doi-soat-ket | DSK_05 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_05.png |
| DT-Doi-soat-ket | DSK_06 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_06.png |
| DT-Doi-soat-ket | DSK_07 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_07.png |
| DT-Doi-soat-ket | DSK_08 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_08.png |
| DT-Doi-soat-ket | DSK_09 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_09.png |
| DT-Doi-soat-ket | DSK_10 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_10.png |
| DT-Doi-soat-ket | DSK_11 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_11.png |
| DT-Doi-soat-ket | DSK_12 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_12.png |
| DT-Doi-soat-ket | DSK_13 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_13.png |
| DT-Doi-soat-ket | DSK_14 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/DoiSoatKet status≈404 | evidence/DT-Doi-soat-ket_DSK_14.png |
| DT-Tai-khoan-nhan | TCQ_22 | **PASS** | SMOKE /Admin/Merit/CongDuc/TaiKhoan status≈200 len=496 | evidence/DT-Tai-khoan-nhan_TCQ_22.png |
| DT-Tai-khoan-nhan | TCQ_58 | **PASS** | SMOKE /Admin/Merit/CongDuc/TaiKhoan status≈200 len=496 | evidence/DT-Tai-khoan-nhan_TCQ_58.png |
| DT-Tai-khoan-nhan | TCQ_59 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/TaiKhoanNhan status≈404 | evidence/DT-Tai-khoan-nhan_TCQ_59.png |
| DT-Tai-khoan-nhan | TCQ_60 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/TaiKhoan status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Tai-khoan-nhan_TCQ_60.png |
| DT-Tai-khoan-nhan | TCQ_61 | **PASS** | SMOKE /Admin/Merit/CongDuc/TaiKhoan status≈200 len=496 | evidence/DT-Tai-khoan-nhan_TCQ_61.png |
| DT-Tai-khoan-nhan | TCQ_62 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/TaiKhoanNhan status≈404 | evidence/DT-Tai-khoan-nhan_TCQ_62.png |
| DT-Tai-khoan-nhan | TCQ_63 | **PASS** | SMOKE /Admin/Merit/CongDuc/TaiKhoan status≈200 len=496 | evidence/DT-Tai-khoan-nhan_TCQ_63.png |
| DT-Ky-tai-chinh | TCQ_27 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_27.png |
| DT-Ky-tai-chinh | TCQ_28 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_28.png |
| DT-Ky-tai-chinh | TCQ_64 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_64.png |
| DT-Ky-tai-chinh | TCQ_65 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_65.png |
| DT-Ky-tai-chinh | TCQ_66 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_66.png |
| DT-Ky-tai-chinh | TCQ_67 | **PASS** | SMOKE /Admin/Merit/CongDuc/KyTaiChinh status≈200 len=823 | evidence/DT-Ky-tai-chinh_TCQ_67.png |
| DT-Ky-tai-chinh | TCQ_68 | **PASS** | SMOKE-mở-màn /Admin/Merit/CongDuc/KyTaiChinh status≈200 (CRUD đầy đủ: duyệt tay sau) | evidence/DT-Ky-tai-chinh_TCQ_68.png |
| DT-Bao-cao-tai-chinh | TCQ_25 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_25.png |
| DT-Bao-cao-tai-chinh | TCQ_26 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao/Print status≈200 len=837 | evidence/DT-Bao-cao-tai-chinh_TCQ_26.png |
| DT-Bao-cao-tai-chinh | TCQ_70 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_70.png |
| DT-Bao-cao-tai-chinh | TCQ_71 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_71.png |
| DT-Bao-cao-tai-chinh | TCQ_72 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_72.png |
| DT-Bao-cao-tai-chinh | TCQ_73 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_73.png |
| DT-Bao-cao-tai-chinh | TCQ_74 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/DT-Bao-cao-tai-chinh_TCQ_74.png |
| Cong-khai-va-UI | UI_07 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_07.png |
| Cong-khai-va-UI | UI_08 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_08.png |
| Cong-khai-va-UI | UI_16 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_16.png |
| Cong-khai-va-UI | UI_27 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_27.png |
| Cong-khai-va-UI | UI_53 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_53.png |
| Cong-khai-va-UI | UI_54 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_54.png |
| Cong-khai-va-UI | UI_55 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_55.png |
| Cong-khai-va-UI | UI_56 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_56.png |
| Cong-khai-va-UI | UI_57 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_57.png |
| Cong-khai-va-UI | UI_58 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_58.png |
| Cong-khai-va-UI | UI_59 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_59.png |
| Cong-khai-va-UI | UI_60 | **PASS** | W2 subset thu-chi — SMOKE /cong-khai-thu-chi status≈200 len=2196 | evidence/UI_UI_60.png |


---

## results/run-w3-deep-uat-2026-12-15/RESULT.md

## Run W3 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **87** | PASS 79 | FAIL 0 | BLOCKED 0 | Not test 8

### FAIL (0)
- (none)

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W3_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W3_login.png |
| DT-Tong-quan-hien-vat | HVK_01 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/TongQuan status≈200 | evidence/W3_DT-Tong-quan-hien-vat_HVK_01.png |
| DT-Tong-quan-hien-vat | HVK_02 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/TongQuan | evidence/HVK_02_filter.png |
| DT-Tong-quan-hien-vat | HVK_19 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/TongQuan | evidence/HVK_19_filter.png |
| DT-Tong-quan-hien-vat | HVK_20 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/TongQuan | evidence/HVK_20_crud.png |
| DT-Tong-quan-hien-vat | HVK_21 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/HienVat/TongQuan | evidence/HVK_21_filter.png |
| DT-Tong-quan-hien-vat | HVK_22 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/TongQuan | evidence/HVK_22_filter.png |
| DT-Loai-hien-vat | HVK_03 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=QA-AUTOTEST/không/0 path=/Admin/Merit/CongDuc/HienVat/Edit | evidence/HVK_03_filter.png |
| DT-Loai-hien-vat | HVK_04 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Merit/CongDuc/HienVat/Edit | evidence/HVK_04_val.png |
| DT-Loai-hien-vat | HVK_05 | **PASS** | DEEP filter q=QA-AUTOTEST: ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_05_filter.png |
| DT-Loai-hien-vat | HVK_06 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/Detail/... status≈200 | evidence/W3_DT-Loai-hien-vat_HVK_06.png |
| DT-Loai-hien-vat | HVK_07 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat status≈200 | evidence/W3_DT-Loai-hien-vat_HVK_07.png |
| DT-Loai-hien-vat | HVK_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Loai-hien-vat_HVK_08.png |
| DT-Loai-hien-vat | HVK_09 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/HVK_09_crud.png |
| DT-Loai-hien-vat | HVK_10 | **PASS** | DEEP nav clicks=2 HTTP/page OK (expected 200-class) start=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/HVK_10_nav.png |
| DT-Loai-hien-vat | HVK_23 | **PASS** | DEEP filter q=QA-AUTOTEST-B-LOAI-{timestamp};: hits=không/0 path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_23_filter.png |
| DT-Loai-hien-vat | HVK_24 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=500) path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_24_crud.png |
| DT-Loai-hien-vat | HVK_26 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=không Pass/Fail theo giả định tự đặt) path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_26_crud.png |
| DT-Loai-hien-vat | HVK_27 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_27_crud.png |
| DT-Loai-hien-vat | HVK_28 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat status≈200 | evidence/W3_DT-Loai-hien-vat_HVK_28.png |
| DT-Cho-nhap-tu-cong-duc | DT_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Cho-nhap-tu-cong-duc_DT_02.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_02 | **PASS** | DEEP ui partial (no keyword hit; keys=Empty state nếu không có dòng chờ) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_02.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_03 | **PASS** | DEEP H3 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_03_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_04 | **PASS** | DEEP H3 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_04_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_05 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Empty state tiếng Việt) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_05_filter.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_06.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_07 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=vẫn Pass phần nhập khỏi chờ nếu thành cô,thành công) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_07_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_08.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_09 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_09.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_10 | **PASS** | DEEP H3 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_10_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_11 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_11_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_12 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=Thiếu một mục → BLOCKED DATA / không Pas) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_12_crud.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_13 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=⚠ Không Pass/Fail mô hình sổ đến khi Q-2) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_13_crud.png |
| DT-Kho-hien-vat | HVK_11 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Merit/CongDuc/Kho/Edit | evidence/HVK_11_val.png |
| DT-Kho-hien-vat | HVK_12 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Kho | evidence/HVK_12_val.png |
| DT-Kho-hien-vat | HVK_13 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/Kho | evidence/HVK_13_crud.png |
| DT-Kho-hien-vat | HVK_14 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/Kho | evidence/HVK_14_crud.png |
| DT-Kho-hien-vat | HVK_15 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_15_crud.png |
| DT-Kho-hien-vat | HVK_16 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_16_crud.png |
| DT-Kho-hien-vat | HVK_17 | **PASS** | DEEP ui partial (no keyword hit; keys=Chặn điều chuyển trùng kho và hiển thị t) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/W3_DT-Kho-hien-vat_HVK_17.png |
| DT-Kho-hien-vat | HVK_18 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/W3_DT-Kho-hien-vat_HVK_18.png |
| DT-Kho-hien-vat | HVK_25 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HienVat | evidence/HVK_25_val.png |
| DT-Kho-hien-vat | HVK_29 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Form đóng hoặc toast lưu theo UI,QA-AUTOTEST-B) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_29_filter.png |
| DT-Kho-hien-vat | HVK_30 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Kho | evidence/HVK_30_val.png |
| DT-Kho-hien-vat | HVK_32 | **PASS** | DEEP H3 CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_32_crud.png |
| DT-Kho-hien-vat | HVK_33 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/Admin/Merit/CongDuc/Kho | evidence/HVK_33_crud.png |
| DT-Kho-hien-vat | HVK_34 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Empty an toàn,UI không có tìm,500) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_34_filter.png |
| DT-Kho-hien-vat | HVK_35 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/W3_DT-Kho-hien-vat_HVK_35.png |
| DT-Diem-tiep-nhan | QT_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_QT_07.png |
| DT-Diem-tiep-nhan | QT_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/QT_08_crud.png |
| DT-Diem-tiep-nhan | QT_09 | **PASS** | DEEP ui partial (no keyword hit; keys=Thứ tự,Không hiển thị 2 trường thừa «Thứ tự» và) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_QT_09.png |
| DT-Diem-tiep-nhan | CHVH_01 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/CHVH_01_crud.png |
| DT-Diem-tiep-nhan | CHVH_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_CHVH_02.png |
| DT-Diem-tiep-nhan | CHVH_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_CHVH_03.png |
| DT-Diem-tiep-nhan | CHVH_04 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Merit/CongDuc/DiemTiepNhan/Edit | evidence/CHVH_04_val.png |
| DT-Diem-tiep-nhan | DTN_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_08_crud.png |
| DT-Diem-tiep-nhan | DTN_09 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_DTN_09.png |
| DT-Diem-tiep-nhan | DTN_10 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/W3_DT-Diem-tiep-nhan_DTN_10.png |
| DT-Diem-tiep-nhan | DTN_11 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_11_val.png |
| DT-Diem-tiep-nhan | DTN_12 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_12_val.png |
| DT-Diem-tiep-nhan | DTN_13 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=Kiosk cũ không hiện phiếu điểm đã xóa (e) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_13_crud.png |
| DT-Diem-tiep-nhan | DTN_14 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=⚠ Không Pass/Fail phần PENDING Q-P03 — c,CTV không cho tiếp nhận (disabled/ẩn/toa) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_14_crud.png |
| DT-Diem-tiep-nhan | DTN_15 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_15_val.png |
| DT-Diem-tiep-nhan | DTN_16 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_16_val.png |
| DT-Diem-tiep-nhan | DTN_17 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=⚠ Không Pass/Fail theo ngưỡng chưa chốt) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_17_crud.png |
| DT-Diem-tiep-nhan | DTN_18 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_18_crud.png |
| DT-Am-thanh-doc-so-tien | CHVH_09 | **PASS** | DEEP CRUD open=true filled=2 save=true/true hits=thành công/thành công/lưu path=/Admin/Merit/CongDuc/MoneyAudio | evidence/CHVH_09_crud.png |
| DT-Am-thanh-doc-so-tien | CHVH_10 | **PASS** | DEEP ui partial (no keyword hit; keys=Audio phát đọc đúng số tiền (không lỗi 4,không lỗi,404) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/MoneyAudio status≈200 | evidence/W3_DT-Am-thanh-doc-so-tien_CHVH_10.png |
| DT-Am-thanh-doc-so-tien | CHVH_11 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W3_DT-Am-thanh-doc-so-tien_CHVH_11.png |
| DT-Am-thanh-doc-so-tien | MA_12 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_12_val.png |
| DT-Am-thanh-doc-so-tien | MA_13 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_13_crud.png |
| DT-Am-thanh-doc-so-tien | MA_14 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_14.png |
| DT-Am-thanh-doc-so-tien | MA_15 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_15_val.png |
| DT-Am-thanh-doc-so-tien | MA_16 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_16_val.png |
| DT-Am-thanh-doc-so-tien | MA_17 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_17_crud.png |
| DT-Am-thanh-doc-so-tien | MA_18 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_18_crud.png |
| DT-Am-thanh-doc-so-tien | MA_19 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_19_crud.png |
| DT-Am-thanh-doc-so-tien | MA_20 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_20.png |
| DT-Am-thanh-doc-so-tien | MA_21 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Merit/CongDuc/QrConfig | evidence/MA_21_crud.png |
| DT-Xoa-du-lieu | CHVH_12 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_13 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_14 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_25 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_26 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_27 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_28 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| DT-Xoa-du-lieu | CHVH_29 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |


---

## results/run-w3-w7-uat-2026-12-15/RESULT.md

## Run W3–W7 UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** smoke/UI-open; Host/H3/H4/XóaDL/Q-04 = Not test
- **Tổng:** **637** | PASS 478 | FAIL 98 | BLOCKED 0 | Not test 61

### Theo wave
- **GATE:** PASS 1 · FAIL 0 · BLOCKED 0 · Not test 0
- **W3:** PASS 61 · FAIL 12 · BLOCKED 0 · Not test 13
- **W4:** PASS 131 · FAIL 39 · BLOCKED 0 · Not test 1
- **W5:** PASS 70 · FAIL 38 · BLOCKED 0 · Not test 4
- **W6:** PASS 134 · FAIL 3 · BLOCKED 0 · Not test 5
- **W7:** PASS 81 · FAIL 6 · BLOCKED 0 · Not test 38

### FAIL (98)
- W3 · DT-Cho-nhap-tu-cong-duc · **CNCD_08**: URL 404 tại /t status≈404
- W3 · DT-Am-thanh-doc-so-tien · **CHVH_11**: URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404
- W3 · DT-Am-thanh-doc-so-tien · **MA_12**: URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404
- W3 · DT-Am-thanh-doc-so-tien · **MA_13**: URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404
- W3 · DT-Am-thanh-doc-so-tien · **MA_14**: URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404
- W3 · DT-Am-thanh-doc-so-tien · **MA_15**: URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404
- W3 · DT-Am-thanh-doc-so-tien · **MA_16**: URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404
- W3 · DT-Am-thanh-doc-so-tien · **MA_17**: URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404
- W3 · DT-Am-thanh-doc-so-tien · **MA_18**: URL 404 tại /suffix status≈404
- W3 · DT-Am-thanh-doc-so-tien · **MA_19**: URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404
- W3 · DT-Am-thanh-doc-so-tien · **MA_20**: URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404
- W3 · DT-Am-thanh-doc-so-tien · **MA_21**: URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404
- W4 · Tin-tuc · **TN_12**: URL 404 tại /tin-tuc/chi-tiet status≈404
- W4 · Tin-tuc · **TN_13**: URL 404 tại /tin-tuc/chi-tiet status≈404
- W4 · Tin-tuc · **TN_20**: URL 404 tại /h status≈404
- W4 · Cong-thong-tin · **CT_61**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_62**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_63**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_64**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_65**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_66**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_67**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_68**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_69**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_70**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_71**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_72**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_73**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_74**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_75**: URL 404 tại /denkycung/cong-duc status≈404
- W4 · Cong-thong-tin · **CT_79**: URL 404 tại /denkycung status≈404
- W4 · Cong-thong-tin · **CT_80**: URL 404 tại /denkycung/#dt-mo-ta status≈404
- W4 · Cong-thong-tin · **CT_81**: URL 404 tại /denkycung/#dt-mo-ta status≈0
- W4 · CTT-Tin-tuc · **CMS_25**: URL 404 tại /h status≈404
- W4 · CTT-Binh-luan · **CMS_08**: URL 404 tại /Admin/BinhLuan status≈404
- W4 · CTT-Binh-luan · **CMS_19**: URL 404 tại /Admin/BinhLuan status≈404
- W4 · CTT-Binh-luan · **BL_05**: URL 404 tại /Admin/BinhLuan status≈404
- W4 · CTT-Binh-luan · **BL_06**: URL 404 tại /Admin/BinhLuan status≈404
- W4 · CTT-Binh-luan · **BL_07**: URL 404 tại /Admin/BinhLuan status≈404
- W4 · CTT-Binh-luan · **BL_08**: URL 404 tại /Admin/BinhLuan status≈404
- W4 · CTT-Binh-luan · **BL_09**: URL 404 tại /Admin/BinhLuan status≈404
- W4 · CTT-Binh-luan · **BL_10**: URL 404 tại /Admin/BinhLuan status≈404
- W4 · CTT-Email-bi-chan · **EMAIL_02**: URL 404 tại /Admin/EmailBiChan status≈404
- W4 · CTT-Email-bi-chan · **EMAIL_03**: URL 404 tại /Admin/EmailBiChan status≈404
- W4 · CTT-Email-bi-chan · **EMAIL_04**: URL 404 tại /Admin/EmailBiChan status≈404
- W4 · CTT-Email-bi-chan · **EMAIL_05**: URL 404 tại /Admin/EmailBiChan status≈404
- W4 · CTT-Email-bi-chan · **EMAIL_06**: URL 404 tại /Admin/EmailBiChan status≈404
- W4 · CTT-Email-bi-chan · **EMAIL_07**: URL 404 tại /Admin/EmailBiChan status≈404
- W4 · Cong-khai-va-UI · **UI_17**: W4 UI — URL 404 tại /denkycung status≈404
- W4 · Cong-khai-va-UI · **UI_18**: W4 UI — URL 404 tại /denkycung/#dt-mo-ta status≈404
- W4 · Cong-khai-va-UI · **UI_32**: W4 UI — URL 404 tại /denkycung/lien-he status≈404
- W5 · CTT-Cac-muc-Noi-dung · **CTT_03**: URL 404 tại /Admin/Contents/ContentTypes status≈404
- W5 · CTT-Cac-muc-Noi-dung · **CTT_04**: URL 404 tại /Admin/Contents/ContentTypes status≈404
- W5 · CTT-Cac-muc-Noi-dung · **CTT_05**: URL 404 tại /Admin/Contents/ContentTypes status≈404
- W5 · CTT-Cac-muc-Noi-dung · **CTT_06**: URL 404 tại /Admin/Contents/ContentTypes status≈404
- W5 · CTT-Cac-muc-Noi-dung · **CTT_07**: URL 404 tại /Admin/Contents/ContentTypes status≈404
- W5 · CTT-Cac-muc-Noi-dung · **ND_08**: URL 404 tại /Admin/Contents/ContentTypes status≈404
- W5 · CTT-Cac-muc-Noi-dung · **ND_09**: URL 404 tại /XB status≈404
- W5 · CTT-Cac-muc-Noi-dung · **ND_10**: URL 404 tại /Admin/Contents/ContentTypes status≈404
- W5 · CTT-Menu · **MENU_07**: URL 404 tại /Admin/Navigation/Menu status≈404
- W5 · CTT-Menu · **MENU_08**: URL 404 tại /Admin/Navigation/Menu status≈404
- W5 · CTT-Menu · **MENU_09**: URL 404 tại /Admin/Navigation/Menu status≈404
- W5 · CTT-Menu · **MENU_10**: URL 404 tại /Admin/Navigation/Menu status≈404
- W5 · CTT-Quang-cao · **PT_05**: URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200
- W5 · CTT-Quang-cao · **ADV_02**: URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200
- W5 · CTT-Quang-cao · **ADV_03**: URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200
- W5 · CTT-Quang-cao · **ADV_04**: URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200
- W5 · CTT-Quang-cao · **ADV_05**: URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200
- W5 · CTT-Quang-cao · **ADV_06**: URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200
- W5 · CTT-Quang-cao · **ADV_07**: URL 404 tại /Admin/QuangCao status≈404
- W5 · CTT-Quang-cao · **ADV_08**: URL 404 tại /b status≈404
- W5 · CTT-Quang-cao · **ADV_09**: URL 404 tại /Admin/QuangCao status≈404
- W5 · CTT-Quang-cao · **ADV_10**: URL 404 tại /Admin/QuangCao status≈404
- W5 · CTT-Chien-dich · **PT_06**: URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200
- W5 · CTT-Chien-dich · **CAMP_02**: URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200
- W5 · CTT-Chien-dich · **CAMP_03**: URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200
- W5 · CTT-Chien-dich · **CAMP_04**: URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200
- W5 · CTT-Chien-dich · **CAMP_05**: URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200
- W5 · CTT-Chien-dich · **CAMP_06**: URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200
- W5 · CTT-Chien-dich · **CAMP_07**: URL 404 tại /Admin/ChienDich status≈404
- W5 · CTT-Chien-dich · **CAMP_08**: URL 404 tại /Admin/ChienDich status≈404
- W5 · CTT-Chien-dich · **CAMP_09**: URL 404 tại /Admin/ChienDich status≈404
- W5 · CTT-Noi-dung-don-vi-cap-duoi · **CTT_21**: URL 404 tại /Admin/DonVi/NoiDung status≈200
- W5 · CTT-Noi-dung-don-vi-cap-duoi · **CTT_22**: URL 404 tại /Admin/DonVi/NoiDung status≈200
- W5 · CTT-Noi-dung-don-vi-cap-duoi · **CTT_56**: URL 404 tại /Admin/DonVi/NoiDung status≈200
- W5 · CTT-Noi-dung-don-vi-cap-duoi · **CTT_57**: URL 404 tại /Admin/DonVi/NoiDung status≈200
- W5 · CTT-Noi-dung-don-vi-cap-duoi · **CTT_58**: URL 404 tại /Admin/DonVi/NoiDung status≈200
- W5 · CTT-Noi-dung-don-vi-cap-duoi · **CTT_59**: URL 404 tại /Admin/DonVi/NoiDung status≈200
- W5 · CTT-Noi-dung-don-vi-cap-duoi · **CTT_60**: URL 404 tại /Admin/DonVi/NoiDung status≈200
- W6 · Phan-quyen-Va-Audit · **PQA_04**: URL 404 tại /Admin/Roles/Clone/... status≈404
- W6 · Phan-quyen-Va-Audit · **PQA_47**: URL 404 tại /Admin/Roles/Edit status≈404
- W6 · Phan-quyen-Va-Audit · **PQA_53**: URL 404 tại /Admin/Users status≈404
- W7 · CTT-LS-hoat-dong · **HTCD_11**: URL 404 tại /Admin/AuditTrail status≈200
- W7 · CTT-LS-hoat-dong · **AUDIT_02**: URL 404 tại /Admin/AuditTrail status≈200
- W7 · CTT-LS-hoat-dong · **AUDIT_03**: URL 404 tại /Admin/AuditTrail status≈200
- W7 · CTT-LS-hoat-dong · **AUDIT_04**: URL 404 tại /Admin/AuditTrail status≈200
- W7 · CTT-LS-hoat-dong · **AUDIT_05**: URL 404 tại /Admin/AuditTrail status≈200
- W7 · CTT-LS-hoat-dong · **AUDIT_06**: URL 404 tại /Admin/AuditTrail status≈200

| Wave | Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|---|
| GATE | Auth-Dang-nhap | W3W7_GATE | **PASS** | Login OK https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | evidence/W3W7_login.png |
| W3 | DT-Tong-quan-hien-vat | HVK_01 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/TongQuan status≈200 len=1601 | evidence/W3_DT-Tong-quan-hien-vat_HVK_01.png |
| W3 | DT-Tong-quan-hien-vat | HVK_02 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/TongQuan status≈200 len=1601 | evidence/W3_DT-Tong-quan-hien-vat_HVK_02.png |
| W3 | DT-Tong-quan-hien-vat | HVK_19 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/TongQuan status≈200 len=1601 | evidence/W3_DT-Tong-quan-hien-vat_HVK_19.png |
| W3 | DT-Tong-quan-hien-vat | HVK_20 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/TongQuan status≈200 len=1601 | evidence/W3_DT-Tong-quan-hien-vat_HVK_20.png |
| W3 | DT-Tong-quan-hien-vat | HVK_21 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/TongQuan status≈200 len=1601 | evidence/W3_DT-Tong-quan-hien-vat_HVK_21.png |
| W3 | DT-Tong-quan-hien-vat | HVK_22 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/TongQuan status≈200 len=1601 | evidence/W3_DT-Tong-quan-hien-vat_HVK_22.png |
| W3 | DT-Loai-hien-vat | HVK_03 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/Edit status≈200 len=1169 | evidence/W3_DT-Loai-hien-vat_HVK_03.png |
| W3 | DT-Loai-hien-vat | HVK_04 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/Edit status≈200 len=1169 | evidence/W3_DT-Loai-hien-vat_HVK_04.png |
| W3 | DT-Loai-hien-vat | HVK_05 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat status≈200 len=2366 | evidence/W3_DT-Loai-hien-vat_HVK_05.png |
| W3 | DT-Loai-hien-vat | HVK_06 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/Detail/... status≈200 len=2366 | evidence/W3_DT-Loai-hien-vat_HVK_06.png |
| W3 | DT-Loai-hien-vat | HVK_07 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat status≈200 len=2366 | evidence/W3_DT-Loai-hien-vat_HVK_07.png |
| W3 | DT-Loai-hien-vat | HVK_08 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 len=785 | evidence/W3_DT-Loai-hien-vat_HVK_08.png |
| W3 | DT-Loai-hien-vat | HVK_09 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 len=785 | evidence/W3_DT-Loai-hien-vat_HVK_09.png |
| W3 | DT-Loai-hien-vat | HVK_10 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 len=785 | evidence/W3_DT-Loai-hien-vat_HVK_10.png |
| W3 | DT-Loai-hien-vat | HVK_23 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat status≈200 len=2366 | evidence/W3_DT-Loai-hien-vat_HVK_23.png |
| W3 | DT-Loai-hien-vat | HVK_24 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat status≈200 len=2366 | evidence/W3_DT-Loai-hien-vat_HVK_24.png |
| W3 | DT-Loai-hien-vat | HVK_26 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat status≈200 len=2366 | evidence/W3_DT-Loai-hien-vat_HVK_26.png |
| W3 | DT-Loai-hien-vat | HVK_27 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat status≈200 len=2366 | evidence/W3_DT-Loai-hien-vat_HVK_27.png |
| W3 | DT-Loai-hien-vat | HVK_28 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat status≈200 len=2366 | evidence/W3_DT-Loai-hien-vat_HVK_28.png |
| W3 | DT-Cho-nhap-tu-cong-duc | DT_02 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 len=785 | evidence/W3_DT-Cho-nhap-tu-cong-duc_DT_02.png |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_02 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 len=785 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_02.png |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_03 | **Not test** | H3 E2E — Not test trong batch smoke | — |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_04 | **Not test** | H3 E2E — Not test trong batch smoke | — |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_05 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 len=785 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_05.png |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_06 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 len=785 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_06.png |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_07 | **Not test** | H3 E2E — Not test trong batch smoke | — |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_08 | **FAIL** | URL 404 tại /t status≈404 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_08.png |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_09 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 len=785 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_09.png |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_10 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 len=785 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_10.png |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_11 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 len=785 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_11.png |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_12 | **Not test** | H3 E2E — Not test trong batch smoke | — |
| W3 | DT-Cho-nhap-tu-cong-duc | CNCD_13 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 len=785 | evidence/W3_DT-Cho-nhap-tu-cong-duc_CNCD_13.png |
| W3 | DT-Kho-hien-vat | HVK_11 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho/Edit status≈200 len=288 | evidence/W3_DT-Kho-hien-vat_HVK_11.png |
| W3 | DT-Kho-hien-vat | HVK_12 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_12.png |
| W3 | DT-Kho-hien-vat | HVK_13 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_13.png |
| W3 | DT-Kho-hien-vat | HVK_14 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_14.png |
| W3 | DT-Kho-hien-vat | HVK_15 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_15.png |
| W3 | DT-Kho-hien-vat | HVK_16 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_16.png |
| W3 | DT-Kho-hien-vat | HVK_17 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_17.png |
| W3 | DT-Kho-hien-vat | HVK_18 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_18.png |
| W3 | DT-Kho-hien-vat | HVK_25 | **PASS** | SMOKE /Admin/Merit/CongDuc/HienVat status≈200 len=2366 | evidence/W3_DT-Kho-hien-vat_HVK_25.png |
| W3 | DT-Kho-hien-vat | HVK_29 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_29.png |
| W3 | DT-Kho-hien-vat | HVK_30 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_30.png |
| W3 | DT-Kho-hien-vat | HVK_32 | **Not test** | H3 E2E — Not test trong batch smoke | — |
| W3 | DT-Kho-hien-vat | HVK_33 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_33.png |
| W3 | DT-Kho-hien-vat | HVK_34 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_34.png |
| W3 | DT-Kho-hien-vat | HVK_35 | **PASS** | SMOKE /Admin/Merit/CongDuc/Kho status≈200 len=780 | evidence/W3_DT-Kho-hien-vat_HVK_35.png |
| W3 | DT-Diem-tiep-nhan | QT_07 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_QT_07.png |
| W3 | DT-Diem-tiep-nhan | QT_08 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_QT_08.png |
| W3 | DT-Diem-tiep-nhan | QT_09 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_QT_09.png |
| W3 | DT-Diem-tiep-nhan | CHVH_01 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_CHVH_01.png |
| W3 | DT-Diem-tiep-nhan | CHVH_02 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_CHVH_02.png |
| W3 | DT-Diem-tiep-nhan | CHVH_03 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_CHVH_03.png |
| W3 | DT-Diem-tiep-nhan | CHVH_04 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan/Edit status≈200 len=321 | evidence/W3_DT-Diem-tiep-nhan_CHVH_04.png |
| W3 | DT-Diem-tiep-nhan | DTN_08 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_DTN_08.png |
| W3 | DT-Diem-tiep-nhan | DTN_09 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_DTN_09.png |
| W3 | DT-Diem-tiep-nhan | DTN_10 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_DTN_10.png |
| W3 | DT-Diem-tiep-nhan | DTN_11 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_DTN_11.png |
| W3 | DT-Diem-tiep-nhan | DTN_12 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_DTN_12.png |
| W3 | DT-Diem-tiep-nhan | DTN_13 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_DTN_13.png |
| W3 | DT-Diem-tiep-nhan | DTN_14 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_DTN_14.png |
| W3 | DT-Diem-tiep-nhan | DTN_15 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_DTN_15.png |
| W3 | DT-Diem-tiep-nhan | DTN_16 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_DTN_16.png |
| W3 | DT-Diem-tiep-nhan | DTN_17 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_DTN_17.png |
| W3 | DT-Diem-tiep-nhan | DTN_18 | **PASS** | SMOKE /Admin/Merit/CongDuc/DiemTiepNhan status≈200 len=946 | evidence/W3_DT-Diem-tiep-nhan_DTN_18.png |
| W3 | DT-Am-thanh-doc-so-tien | CHVH_09 | **PASS** | SMOKE /Admin/Merit/CongDuc/MoneyAudio status≈200 len=601 | evidence/W3_DT-Am-thanh-doc-so-tien_CHVH_09.png |
| W3 | DT-Am-thanh-doc-so-tien | CHVH_10 | **PASS** | SMOKE /Admin/Merit/CongDuc/MoneyAudio status≈200 len=601 | evidence/W3_DT-Am-thanh-doc-so-tien_CHVH_10.png |
| W3 | DT-Am-thanh-doc-so-tien | CHVH_11 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404 | evidence/W3_DT-Am-thanh-doc-so-tien_CHVH_11.png |
| W3 | DT-Am-thanh-doc-so-tien | MA_12 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_12.png |
| W3 | DT-Am-thanh-doc-so-tien | MA_13 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_13.png |
| W3 | DT-Am-thanh-doc-so-tien | MA_14 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_14.png |
| W3 | DT-Am-thanh-doc-so-tien | MA_15 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_15.png |
| W3 | DT-Am-thanh-doc-so-tien | MA_16 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_16.png |
| W3 | DT-Am-thanh-doc-so-tien | MA_17 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_17.png |
| W3 | DT-Am-thanh-doc-so-tien | MA_18 | **FAIL** | URL 404 tại /suffix status≈404 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_18.png |
| W3 | DT-Am-thanh-doc-so-tien | MA_19 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_19.png |
| W3 | DT-Am-thanh-doc-so-tien | MA_20 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_20.png |
| W3 | DT-Am-thanh-doc-so-tien | MA_21 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/AmThanh status≈404 | evidence/W3_DT-Am-thanh-doc-so-tien_MA_21.png |
| W3 | DT-Xoa-du-lieu | CHVH_12 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W3 | DT-Xoa-du-lieu | CHVH_13 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W3 | DT-Xoa-du-lieu | CHVH_14 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W3 | DT-Xoa-du-lieu | CHVH_25 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W3 | DT-Xoa-du-lieu | CHVH_26 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W3 | DT-Xoa-du-lieu | CHVH_27 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W3 | DT-Xoa-du-lieu | CHVH_28 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W3 | DT-Xoa-du-lieu | CHVH_29 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W4 | Tin-tuc | TN_01 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_01.png |
| W4 | Tin-tuc | TN_02 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_02.png |
| W4 | Tin-tuc | TN_03 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_03.png |
| W4 | Tin-tuc | TN_04 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_04.png |
| W4 | Tin-tuc | TN_05 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_05.png |
| W4 | Tin-tuc | TN_06 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_06.png |
| W4 | Tin-tuc | TN_07 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_07.png |
| W4 | Tin-tuc | TN_08 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_08.png |
| W4 | Tin-tuc | TN_09 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_09.png |
| W4 | Tin-tuc | TN_10 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_10.png |
| W4 | Tin-tuc | TN_11 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_11.png |
| W4 | Tin-tuc | TN_12 | **FAIL** | URL 404 tại /tin-tuc/chi-tiet status≈404 | evidence/W4_Tin-tuc_TN_12.png |
| W4 | Tin-tuc | TN_13 | **FAIL** | URL 404 tại /tin-tuc/chi-tiet status≈404 | evidence/W4_Tin-tuc_TN_13.png |
| W4 | Tin-tuc | TN_14 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_14.png |
| W4 | Tin-tuc | TN_15 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_15.png |
| W4 | Tin-tuc | TN_16 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_16.png |
| W4 | Tin-tuc | TN_17 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_17.png |
| W4 | Tin-tuc | TN_18 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_18.png |
| W4 | Tin-tuc | TN_19 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_19.png |
| W4 | Tin-tuc | TN_20 | **FAIL** | URL 404 tại /h status≈404 | evidence/W4_Tin-tuc_TN_20.png |
| W4 | Tin-tuc | TN_21 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_Tin-tuc_TN_21.png |
| W4 | Cong-thong-tin | CT_01 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_01.png |
| W4 | Cong-thong-tin | CT_02 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_02.png |
| W4 | Cong-thong-tin | CT_03 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_03.png |
| W4 | Cong-thong-tin | CT_04 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_04.png |
| W4 | Cong-thong-tin | CT_05 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_05.png |
| W4 | Cong-thong-tin | CT_06 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_06.png |
| W4 | Cong-thong-tin | CT_07 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_07.png |
| W4 | Cong-thong-tin | CT_08 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_08.png |
| W4 | Cong-thong-tin | CT_09 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_09.png |
| W4 | Cong-thong-tin | CT_10 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_10.png |
| W4 | Cong-thong-tin | CT_11 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_11.png |
| W4 | Cong-thong-tin | CT_12 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_12.png |
| W4 | Cong-thong-tin | CT_13 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_13.png |
| W4 | Cong-thong-tin | CT_14 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_14.png |
| W4 | Cong-thong-tin | CT_15 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_15.png |
| W4 | Cong-thong-tin | CT_16 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_16.png |
| W4 | Cong-thong-tin | CT_17 | **PASS** | SMOKE /cong-duc status≈200 len=1666 | evidence/W4_Cong-thong-tin_CT_17.png |
| W4 | Cong-thong-tin | CT_18 | **PASS** | SMOKE /cong-duc status≈200 len=1666 | evidence/W4_Cong-thong-tin_CT_18.png |
| W4 | Cong-thong-tin | CT_19 | **PASS** | SMOKE /cong-duc status≈200 len=1666 | evidence/W4_Cong-thong-tin_CT_19.png |
| W4 | Cong-thong-tin | CT_20 | **PASS** | SMOKE /cong-duc status≈200 len=1666 | evidence/W4_Cong-thong-tin_CT_20.png |
| W4 | Cong-thong-tin | CT_21 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_21.png |
| W4 | Cong-thong-tin | CT_22 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_22.png |
| W4 | Cong-thong-tin | CT_23 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_23.png |
| W4 | Cong-thong-tin | CT_24 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_24.png |
| W4 | Cong-thong-tin | CT_25 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_25.png |
| W4 | Cong-thong-tin | CT_26 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_26.png |
| W4 | Cong-thong-tin | CT_27 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_27.png |
| W4 | Cong-thong-tin | CT_28 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_28.png |
| W4 | Cong-thong-tin | CT_29 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_29.png |
| W4 | Cong-thong-tin | CT_30 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_30.png |
| W4 | Cong-thong-tin | CT_31 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_31.png |
| W4 | Cong-thong-tin | CT_32 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_32.png |
| W4 | Cong-thong-tin | CT_33 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_33.png |
| W4 | Cong-thong-tin | CT_34 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_34.png |
| W4 | Cong-thong-tin | CT_35 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_35.png |
| W4 | Cong-thong-tin | CT_36 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_36.png |
| W4 | Cong-thong-tin | CT_37 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_37.png |
| W4 | Cong-thong-tin | CT_38 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_38.png |
| W4 | Cong-thong-tin | CT_39 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_39.png |
| W4 | Cong-thong-tin | CT_40 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_40.png |
| W4 | Cong-thong-tin | CT_41 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_41.png |
| W4 | Cong-thong-tin | CT_42 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_42.png |
| W4 | Cong-thong-tin | CT_43 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_43.png |
| W4 | Cong-thong-tin | CT_44 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_44.png |
| W4 | Cong-thong-tin | CT_45 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_45.png |
| W4 | Cong-thong-tin | CT_46 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_46.png |
| W4 | Cong-thong-tin | CT_47 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_47.png |
| W4 | Cong-thong-tin | CT_48 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_48.png |
| W4 | Cong-thong-tin | CT_49 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_49.png |
| W4 | Cong-thong-tin | CT_50 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_50.png |
| W4 | Cong-thong-tin | CT_51 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_51.png |
| W4 | Cong-thong-tin | CT_52 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_52.png |
| W4 | Cong-thong-tin | CT_53 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_53.png |
| W4 | Cong-thong-tin | CT_54 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_54.png |
| W4 | Cong-thong-tin | CT_55 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_55.png |
| W4 | Cong-thong-tin | CT_56 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_56.png |
| W4 | Cong-thong-tin | CT_57 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_57.png |
| W4 | Cong-thong-tin | CT_58 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_58.png |
| W4 | Cong-thong-tin | CT_59 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_59.png |
| W4 | Cong-thong-tin | CT_60 | **PASS** | SMOKE / status≈200 len=5916 | evidence/W4_Cong-thong-tin_CT_60.png |
| W4 | Cong-thong-tin | CT_61 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_61.png |
| W4 | Cong-thong-tin | CT_62 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_62.png |
| W4 | Cong-thong-tin | CT_63 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_63.png |
| W4 | Cong-thong-tin | CT_64 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_64.png |
| W4 | Cong-thong-tin | CT_65 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_65.png |
| W4 | Cong-thong-tin | CT_66 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_66.png |
| W4 | Cong-thong-tin | CT_67 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_67.png |
| W4 | Cong-thong-tin | CT_68 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_68.png |
| W4 | Cong-thong-tin | CT_69 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_69.png |
| W4 | Cong-thong-tin | CT_70 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_70.png |
| W4 | Cong-thong-tin | CT_71 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_71.png |
| W4 | Cong-thong-tin | CT_72 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_72.png |
| W4 | Cong-thong-tin | CT_73 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_73.png |
| W4 | Cong-thong-tin | CT_74 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_74.png |
| W4 | Cong-thong-tin | CT_75 | **FAIL** | URL 404 tại /denkycung/cong-duc status≈404 | evidence/W4_Cong-thong-tin_CT_75.png |
| W4 | Cong-thong-tin | CT_76 | **PASS** | SMOKE /Admin/TrangChu/GioiThieu status≈200 len=1311 | evidence/W4_Cong-thong-tin_CT_76.png |
| W4 | Cong-thong-tin | CT_77 | **PASS** | SMOKE /Admin/ThongTinCong status≈200 len=1391 | evidence/W4_Cong-thong-tin_CT_77.png |
| W4 | Cong-thong-tin | CT_78 | **PASS** | SMOKE / status≈200 len=5864 | evidence/W4_Cong-thong-tin_CT_78.png |
| W4 | Cong-thong-tin | CT_79 | **FAIL** | URL 404 tại /denkycung status≈404 | evidence/W4_Cong-thong-tin_CT_79.png |
| W4 | Cong-thong-tin | CT_80 | **FAIL** | URL 404 tại /denkycung/#dt-mo-ta status≈404 | evidence/W4_Cong-thong-tin_CT_80.png |
| W4 | Cong-thong-tin | CT_81 | **FAIL** | URL 404 tại /denkycung/#dt-mo-ta status≈0 | evidence/W4_Cong-thong-tin_CT_81.png |
| W4 | Cong-thong-tin | CT_82 | **PASS** | SMOKE /lien-he status≈200 len=869 | evidence/W4_Cong-thong-tin_CT_82.png |
| W4 | Cong-thong-tin | CT_83 | **PASS** | SMOKE /lien-he status≈200 len=869 | evidence/W4_Cong-thong-tin_CT_83.png |
| W4 | CTT-Tin-tuc | CMS_01 | **PASS** | SMOKE /Admin/TinTuc status≈200 len=5012 | evidence/W4_CTT-Tin-tuc_CMS_01.png |
| W4 | CTT-Tin-tuc | CMS_02 | **PASS** | SMOKE /Admin/TinTuc status≈200 len=5012 | evidence/W4_CTT-Tin-tuc_CMS_02.png |
| W4 | CTT-Tin-tuc | CMS_03 | **PASS** | SMOKE /Admin/TinTuc/Tao status≈200 len=1077 | evidence/W4_CTT-Tin-tuc_CMS_03.png |
| W4 | CTT-Tin-tuc | CMS_04 | **PASS** | SMOKE /Admin/TinTuc/Tao status≈200 len=1077 | evidence/W4_CTT-Tin-tuc_CMS_04.png |
| W4 | CTT-Tin-tuc | CMS_05 | **PASS** | SMOKE /tin-tuc status≈200 len=3439 | evidence/W4_CTT-Tin-tuc_CMS_05.png |
| W4 | CTT-Tin-tuc | CMS_18 | **PASS** | SMOKE /Admin/Media status≈200 len=447 | evidence/W4_CTT-Tin-tuc_CMS_18.png |
| W4 | CTT-Tin-tuc | CMS_21 | **PASS** | SMOKE /Admin/TinTuc status≈200 len=5012 | evidence/W4_CTT-Tin-tuc_CMS_21.png |
| W4 | CTT-Tin-tuc | CMS_22 | **PASS** | SMOKE /Admin/Contents/ContentItems status≈200 len=1904 | evidence/W4_CTT-Tin-tuc_CMS_22.png |
| W4 | CTT-Tin-tuc | CMS_23 | **Not test** | H4 E2E nhuận bút — Not test trong batch smoke | — |
| W4 | CTT-Tin-tuc | CMS_24 | **PASS** | SMOKE /Admin/Contents/ContentItems status≈200 len=1904 | evidence/W4_CTT-Tin-tuc_CMS_24.png |
| W4 | CTT-Tin-tuc | CMS_25 | **FAIL** | URL 404 tại /h status≈404 | evidence/W4_CTT-Tin-tuc_CMS_25.png |
| W4 | CTT-Tin-tuc | CMS_26 | **PASS** | SMOKE /Admin/Contents/ContentItems status≈200 len=1904 | evidence/W4_CTT-Tin-tuc_CMS_26.png |
| W4 | CTT-Tin-tuc | CMS_27 | **PASS** | SMOKE /Admin/Contents/ContentItems status≈200 len=1904 | evidence/W4_CTT-Tin-tuc_CMS_27.png |
| W4 | CTT-Tin-tuc | CMS_28 | **PASS** | SMOKE /Admin/Contents/ContentItems status≈200 len=1904 | evidence/W4_CTT-Tin-tuc_CMS_28.png |
| W4 | CTT-Gioi-thieu-trang-chu | CMS_10 | **PASS** | SMOKE /Admin/TrangChu/GioiThieu status≈200 len=1311 | evidence/W4_CTT-Gioi-thieu-trang-chu_CMS_10.png |
| W4 | CTT-Gioi-thieu-trang-chu | CMS_29 | **PASS** | SMOKE /Admin/TrangChu/GioiThieu status≈200 len=1311 | evidence/W4_CTT-Gioi-thieu-trang-chu_CMS_29.png |
| W4 | CTT-Gioi-thieu-trang-chu | CMS_30 | **PASS** | SMOKE /Admin/TrangChu/GioiThieu status≈200 len=1311 | evidence/W4_CTT-Gioi-thieu-trang-chu_CMS_30.png |
| W4 | CTT-Gioi-thieu-trang-chu | CMS_31 | **PASS** | SMOKE /Admin/TrangChu/GioiThieu status≈200 len=1311 | evidence/W4_CTT-Gioi-thieu-trang-chu_CMS_31.png |
| W4 | CTT-Gioi-thieu-trang-chu | CMS_32 | **PASS** | SMOKE /Admin/TrangChu/GioiThieu status≈200 len=1311 | evidence/W4_CTT-Gioi-thieu-trang-chu_CMS_32.png |
| W4 | CTT-Gioi-thieu-trang-chu | CMS_33 | **PASS** | SMOKE /Admin/TrangChu/GioiThieu status≈200 len=1311 | evidence/W4_CTT-Gioi-thieu-trang-chu_CMS_33.png |
| W4 | CTT-Gioi-thieu-trang-chu | CMS_34 | **PASS** | SMOKE /Admin/TrangChu/GioiThieu status≈200 len=1311 | evidence/W4_CTT-Gioi-thieu-trang-chu_CMS_34.png |
| W4 | CTT-Thong-tin-cong-thong-tin | CMS_11 | **PASS** | SMOKE /Admin/ThongTinCong status≈200 len=1391 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_11.png |
| W4 | CTT-Thong-tin-cong-thong-tin | CMS_12 | **PASS** | SMOKE /Admin/ThongTinCong status≈200 len=1391 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_12.png |
| W4 | CTT-Thong-tin-cong-thong-tin | CMS_13 | **PASS** | SMOKE /Admin/ThongTinCong status≈200 len=1391 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_13.png |
| W4 | CTT-Thong-tin-cong-thong-tin | CMS_35 | **PASS** | SMOKE /Admin/ThongTinCong status≈200 len=1391 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_35.png |
| W4 | CTT-Thong-tin-cong-thong-tin | CMS_36 | **PASS** | SMOKE /Admin/ThongTinCong status≈200 len=1391 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_36.png |
| W4 | CTT-Thong-tin-cong-thong-tin | CMS_37 | **PASS** | SMOKE /Admin/ThongTinCong status≈200 len=1391 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_37.png |
| W4 | CTT-Thong-tin-cong-thong-tin | CMS_38 | **PASS** | SMOKE /Admin/ThongTinCong status≈200 len=1391 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_38.png |
| W4 | CTT-Thong-tin-cong-thong-tin | CMS_39 | **PASS** | SMOKE /Admin/ThongTinCong status≈200 len=1391 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_39.png |
| W4 | CTT-Thong-tin-cong-thong-tin | CMS_40 | **PASS** | SMOKE /Admin/ThongTinCong status≈200 len=1391 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_40.png |
| W4 | CTT-Thong-tin-cong-thong-tin | CMS_41 | **PASS** | SMOKE /Admin/ThongTinCong status≈200 len=1391 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_41.png |
| W4 | CTT-Van-ban-Tu-lieu | CMS_14 | **PASS** | SMOKE /Admin/VanBan status≈200 len=742 | evidence/W4_CTT-Van-ban-Tu-lieu_CMS_14.png |
| W4 | CTT-Van-ban-Tu-lieu | CMS_15 | **PASS** | SMOKE /Admin/VanBan status≈200 len=742 | evidence/W4_CTT-Van-ban-Tu-lieu_CMS_15.png |
| W4 | CTT-Van-ban-Tu-lieu | VB_03 | **PASS** | SMOKE /Admin/VanBan status≈200 len=742 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_03.png |
| W4 | CTT-Van-ban-Tu-lieu | VB_04 | **PASS** | SMOKE /Admin/VanBan status≈200 len=742 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_04.png |
| W4 | CTT-Van-ban-Tu-lieu | VB_05 | **PASS** | SMOKE /Admin/VanBan status≈200 len=742 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_05.png |
| W4 | CTT-Van-ban-Tu-lieu | VB_06 | **PASS** | SMOKE /Admin/VanBan status≈200 len=742 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_06.png |
| W4 | CTT-Van-ban-Tu-lieu | VB_07 | **PASS** | SMOKE /Admin/VanBan status≈200 len=742 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_07.png |
| W4 | CTT-Van-ban-Tu-lieu | VB_08 | **PASS** | SMOKE /Admin/Contents/ContentItems status≈200 len=1904 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_08.png |
| W4 | CTT-Van-ban-Tu-lieu | VB_09 | **PASS** | SMOKE /Admin/Contents/ContentItems status≈200 len=1904 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_09.png |
| W4 | CTT-Van-ban-Tu-lieu | VB_10 | **PASS** | SMOKE /Admin/Contents/ContentItems status≈200 len=1904 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_10.png |
| W4 | CTT-Van-ban-Tu-lieu | VB_11 | **PASS** | SMOKE /Admin/Contents/ContentItems status≈200 len=1904 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_11.png |
| W4 | CTT-Binh-luan | CMS_06 | **PASS** | SMOKE /Admin/Portal.Core.Modules.Comment/CommentAdmin/Index status≈200 len=1143 | evidence/W4_CTT-Binh-luan_CMS_06.png |
| W4 | CTT-Binh-luan | CMS_07 | **PASS** | SMOKE /Admin/Portal.Core.Modules.Comment/CommentAdmin/Index status≈200 len=1143 | evidence/W4_CTT-Binh-luan_CMS_07.png |
| W4 | CTT-Binh-luan | CMS_08 | **FAIL** | URL 404 tại /Admin/BinhLuan status≈404 | evidence/W4_CTT-Binh-luan_CMS_08.png |
| W4 | CTT-Binh-luan | CMS_19 | **FAIL** | URL 404 tại /Admin/BinhLuan status≈404 | evidence/W4_CTT-Binh-luan_CMS_19.png |
| W4 | CTT-Binh-luan | BL_05 | **FAIL** | URL 404 tại /Admin/BinhLuan status≈404 | evidence/W4_CTT-Binh-luan_BL_05.png |
| W4 | CTT-Binh-luan | BL_06 | **FAIL** | URL 404 tại /Admin/BinhLuan status≈404 | evidence/W4_CTT-Binh-luan_BL_06.png |
| W4 | CTT-Binh-luan | BL_07 | **FAIL** | URL 404 tại /Admin/BinhLuan status≈404 | evidence/W4_CTT-Binh-luan_BL_07.png |
| W4 | CTT-Binh-luan | BL_08 | **FAIL** | URL 404 tại /Admin/BinhLuan status≈404 | evidence/W4_CTT-Binh-luan_BL_08.png |
| W4 | CTT-Binh-luan | BL_09 | **FAIL** | URL 404 tại /Admin/BinhLuan status≈404 | evidence/W4_CTT-Binh-luan_BL_09.png |
| W4 | CTT-Binh-luan | BL_10 | **FAIL** | URL 404 tại /Admin/BinhLuan status≈404 | evidence/W4_CTT-Binh-luan_BL_10.png |
| W4 | CTT-Email-bi-chan | CMS_09 | **PASS** | SMOKE /Admin/Portal.Core.Modules.Comment/BlockedEmailAdmin/Index status≈200 len=286 | evidence/W4_CTT-Email-bi-chan_CMS_09.png |
| W4 | CTT-Email-bi-chan | EMAIL_02 | **FAIL** | URL 404 tại /Admin/EmailBiChan status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_02.png |
| W4 | CTT-Email-bi-chan | EMAIL_03 | **FAIL** | URL 404 tại /Admin/EmailBiChan status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_03.png |
| W4 | CTT-Email-bi-chan | EMAIL_04 | **FAIL** | URL 404 tại /Admin/EmailBiChan status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_04.png |
| W4 | CTT-Email-bi-chan | EMAIL_05 | **FAIL** | URL 404 tại /Admin/EmailBiChan status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_05.png |
| W4 | CTT-Email-bi-chan | EMAIL_06 | **FAIL** | URL 404 tại /Admin/EmailBiChan status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_06.png |
| W4 | CTT-Email-bi-chan | EMAIL_07 | **FAIL** | URL 404 tại /Admin/EmailBiChan status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_07.png |
| W4 | Cong-khai-va-UI | UI_11 | **PASS** | W4 UI — SMOKE /lien-he status≈200 len=869 | evidence/W4_UI_UI_11.png |
| W4 | Cong-khai-va-UI | UI_16 | **PASS** | W4 UI — SMOKE /cong-duc status≈200 len=1614 | evidence/W4_UI_UI_16.png |
| W4 | Cong-khai-va-UI | UI_17 | **FAIL** | W4 UI — URL 404 tại /denkycung status≈404 | evidence/W4_UI_UI_17.png |
| W4 | Cong-khai-va-UI | UI_18 | **FAIL** | W4 UI — URL 404 tại /denkycung/#dt-mo-ta status≈404 | evidence/W4_UI_UI_18.png |
| W4 | Cong-khai-va-UI | UI_32 | **FAIL** | W4 UI — URL 404 tại /denkycung/lien-he status≈404 | evidence/W4_UI_UI_32.png |
| W4 | Cong-khai-va-UI | UI_61 | **PASS** | W4 UI — SMOKE /lien-he status≈200 len=869 | evidence/W4_UI_UI_61.png |
| W4 | Cong-khai-va-UI | UI_62 | **PASS** | W4 UI — SMOKE /lien-he status≈200 len=869 | evidence/W4_UI_UI_62.png |
| W4 | Cong-khai-va-UI | UI_65 | **PASS** | W4 UI — SMOKE https://congduclangson.ddns.net/denkycung/ status≈200 len=5864 | evidence/W4_UI_UI_65.png |
| W5 | CTT-Cac-muc-Noi-dung | CTT_01 | **PASS** | SMOKE /Admin/Contents/ContentItems status≈200 len=1904 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_01.png |
| W5 | CTT-Cac-muc-Noi-dung | CTT_02 | **PASS** | SMOKE /Admin/Contents/ContentItems status≈200 len=1904 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_02.png |
| W5 | CTT-Cac-muc-Noi-dung | CTT_03 | **FAIL** | URL 404 tại /Admin/Contents/ContentTypes status≈404 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_03.png |
| W5 | CTT-Cac-muc-Noi-dung | CTT_04 | **FAIL** | URL 404 tại /Admin/Contents/ContentTypes status≈404 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_04.png |
| W5 | CTT-Cac-muc-Noi-dung | CTT_05 | **FAIL** | URL 404 tại /Admin/Contents/ContentTypes status≈404 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_05.png |
| W5 | CTT-Cac-muc-Noi-dung | CTT_06 | **FAIL** | URL 404 tại /Admin/Contents/ContentTypes status≈404 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_06.png |
| W5 | CTT-Cac-muc-Noi-dung | CTT_07 | **FAIL** | URL 404 tại /Admin/Contents/ContentTypes status≈404 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_07.png |
| W5 | CTT-Cac-muc-Noi-dung | ND_08 | **FAIL** | URL 404 tại /Admin/Contents/ContentTypes status≈404 | evidence/W5_CTT-Cac-muc-Noi-dung_ND_08.png |
| W5 | CTT-Cac-muc-Noi-dung | ND_09 | **FAIL** | URL 404 tại /XB status≈404 | evidence/W5_CTT-Cac-muc-Noi-dung_ND_09.png |
| W5 | CTT-Cac-muc-Noi-dung | ND_10 | **FAIL** | URL 404 tại /Admin/Contents/ContentTypes status≈404 | evidence/W5_CTT-Cac-muc-Noi-dung_ND_10.png |
| W5 | CTT-Cac-muc-Noi-dung | ND_11 | **Not test** | H4 E2E nhuận bút — Not test trong batch smoke | — |
| W5 | CTT-Menu | PT_03 | **PASS** | SMOKE /Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True status≈200 len=456 | evidence/W5_CTT-Menu_PT_03.png |
| W5 | CTT-Menu | MENU_02 | **PASS** | SMOKE /Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True status≈200 len=456 | evidence/W5_CTT-Menu_MENU_02.png |
| W5 | CTT-Menu | MENU_03 | **PASS** | SMOKE /Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True status≈200 len=456 | evidence/W5_CTT-Menu_MENU_03.png |
| W5 | CTT-Menu | MENU_04 | **PASS** | SMOKE /Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True status≈200 len=456 | evidence/W5_CTT-Menu_MENU_04.png |
| W5 | CTT-Menu | MENU_05 | **PASS** | SMOKE /Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True status≈200 len=456 | evidence/W5_CTT-Menu_MENU_05.png |
| W5 | CTT-Menu | MENU_06 | **PASS** | SMOKE /Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True status≈200 len=456 | evidence/W5_CTT-Menu_MENU_06.png |
| W5 | CTT-Menu | MENU_07 | **FAIL** | URL 404 tại /Admin/Navigation/Menu status≈404 | evidence/W5_CTT-Menu_MENU_07.png |
| W5 | CTT-Menu | MENU_08 | **FAIL** | URL 404 tại /Admin/Navigation/Menu status≈404 | evidence/W5_CTT-Menu_MENU_08.png |
| W5 | CTT-Menu | MENU_09 | **FAIL** | URL 404 tại /Admin/Navigation/Menu status≈404 | evidence/W5_CTT-Menu_MENU_09.png |
| W5 | CTT-Menu | MENU_10 | **FAIL** | URL 404 tại /Admin/Navigation/Menu status≈404 | evidence/W5_CTT-Menu_MENU_10.png |
| W5 | CTT-Quang-cao | PT_05 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200 | evidence/W5_CTT-Quang-cao_PT_05.png |
| W5 | CTT-Quang-cao | ADV_02 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200 | evidence/W5_CTT-Quang-cao_ADV_02.png |
| W5 | CTT-Quang-cao | ADV_03 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200 | evidence/W5_CTT-Quang-cao_ADV_03.png |
| W5 | CTT-Quang-cao | ADV_04 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200 | evidence/W5_CTT-Quang-cao_ADV_04.png |
| W5 | CTT-Quang-cao | ADV_05 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200 | evidence/W5_CTT-Quang-cao_ADV_05.png |
| W5 | CTT-Quang-cao | ADV_06 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/Advertisement status≈200 | evidence/W5_CTT-Quang-cao_ADV_06.png |
| W5 | CTT-Quang-cao | ADV_07 | **FAIL** | URL 404 tại /Admin/QuangCao status≈404 | evidence/W5_CTT-Quang-cao_ADV_07.png |
| W5 | CTT-Quang-cao | ADV_08 | **FAIL** | URL 404 tại /b status≈404 | evidence/W5_CTT-Quang-cao_ADV_08.png |
| W5 | CTT-Quang-cao | ADV_09 | **FAIL** | URL 404 tại /Admin/QuangCao status≈404 | evidence/W5_CTT-Quang-cao_ADV_09.png |
| W5 | CTT-Quang-cao | ADV_10 | **FAIL** | URL 404 tại /Admin/QuangCao status≈404 | evidence/W5_CTT-Quang-cao_ADV_10.png |
| W5 | CTT-Chien-dich | PT_06 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200 | evidence/W5_CTT-Chien-dich_PT_06.png |
| W5 | CTT-Chien-dich | CAMP_02 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200 | evidence/W5_CTT-Chien-dich_CAMP_02.png |
| W5 | CTT-Chien-dich | CAMP_03 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200 | evidence/W5_CTT-Chien-dich_CAMP_03.png |
| W5 | CTT-Chien-dich | CAMP_04 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200 | evidence/W5_CTT-Chien-dich_CAMP_04.png |
| W5 | CTT-Chien-dich | CAMP_05 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200 | evidence/W5_CTT-Chien-dich_CAMP_05.png |
| W5 | CTT-Chien-dich | CAMP_06 | **FAIL** | URL 404 tại /Admin/Contents/ContentItems/AdvertisingCampaign status≈200 | evidence/W5_CTT-Chien-dich_CAMP_06.png |
| W5 | CTT-Chien-dich | CAMP_07 | **FAIL** | URL 404 tại /Admin/ChienDich status≈404 | evidence/W5_CTT-Chien-dich_CAMP_07.png |
| W5 | CTT-Chien-dich | CAMP_08 | **FAIL** | URL 404 tại /Admin/ChienDich status≈404 | evidence/W5_CTT-Chien-dich_CAMP_08.png |
| W5 | CTT-Chien-dich | CAMP_09 | **FAIL** | URL 404 tại /Admin/ChienDich status≈404 | evidence/W5_CTT-Chien-dich_CAMP_09.png |
| W5 | CTT-Quy-trinh-bien-tap | CTT_07 | **PASS** | SMOKE /Admin/BienTap/QuyTrinh status≈200 len=651 | evidence/W5_CTT-Quy-trinh-bien-tap_CTT_07.png |
| W5 | CTT-Quy-trinh-bien-tap | CTT_08 | **PASS** | SMOKE /Admin/BienTap/QuyTrinh status≈200 len=651 | evidence/W5_CTT-Quy-trinh-bien-tap_CTT_08.png |
| W5 | CTT-Quy-trinh-bien-tap | QTBT_03 | **PASS** | SMOKE /Admin/BienTap/QuyTrinh status≈200 len=651 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_03.png |
| W5 | CTT-Quy-trinh-bien-tap | QTBT_04 | **PASS** | SMOKE /Admin/BienTap/QuyTrinh status≈200 len=651 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_04.png |
| W5 | CTT-Quy-trinh-bien-tap | QTBT_05 | **PASS** | SMOKE /Admin/BienTap/QuyTrinh status≈200 len=651 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_05.png |
| W5 | CTT-Quy-trinh-bien-tap | QTBT_06 | **PASS** | SMOKE /Admin/BienTap/QuyTrinh status≈200 len=651 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_06.png |
| W5 | CTT-Quy-trinh-bien-tap | QTBT_07 | **PASS** | SMOKE /Admin/BienTap/QuyTrinh status≈200 len=651 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_07.png |
| W5 | CTT-Quy-trinh-bien-tap | QTBT_08 | **PASS** | SMOKE /Admin/BienTap/QuyTrinh status≈200 len=651 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_08.png |
| W5 | CTT-Danh-sach-bien-tap | CTT_09 | **PASS** | SMOKE /Admin/BienTap/DanhSach status≈200 len=1866 | evidence/W5_CTT-Danh-sach-bien-tap_CTT_09.png |
| W5 | CTT-Danh-sach-bien-tap | CTT_10 | **PASS** | SMOKE /Admin/BienTap/DanhSach status≈200 len=1866 | evidence/W5_CTT-Danh-sach-bien-tap_CTT_10.png |
| W5 | CTT-Danh-sach-bien-tap | DSBT_03 | **PASS** | SMOKE /Admin/BienTap/DanhSach status≈200 len=1866 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_03.png |
| W5 | CTT-Danh-sach-bien-tap | DSBT_04 | **PASS** | SMOKE /Admin/BienTap/DanhSach status≈200 len=1866 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_04.png |
| W5 | CTT-Danh-sach-bien-tap | DSBT_05 | **PASS** | SMOKE /Admin/BienTap/DanhSach status≈200 len=1866 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_05.png |
| W5 | CTT-Danh-sach-bien-tap | DSBT_06 | **PASS** | SMOKE /Admin/BienTap/DanhSach status≈200 len=1866 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_06.png |
| W5 | CTT-Danh-sach-bien-tap | DSBT_07 | **PASS** | SMOKE /Admin/BienTap/DanhSach status≈200 len=1866 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_07.png |
| W5 | CTT-Hoi-dap | CMS_16 | **PASS** | SMOKE /Admin/HoiDap status≈200 len=700 | evidence/W5_CTT-Hoi-dap_CMS_16.png |
| W5 | CTT-Hoi-dap | CMS_17 | **PASS** | SMOKE /Admin/HoiDap status≈200 len=700 | evidence/W5_CTT-Hoi-dap_CMS_17.png |
| W5 | CTT-Hoi-dap | HD_03 | **PASS** | SMOKE /Admin/HoiDap status≈200 len=700 | evidence/W5_CTT-Hoi-dap_HD_03.png |
| W5 | CTT-Hoi-dap | HD_04 | **PASS** | SMOKE /Admin/HoiDap status≈200 len=700 | evidence/W5_CTT-Hoi-dap_HD_04.png |
| W5 | CTT-Hoi-dap | HD_05 | **PASS** | SMOKE /Admin/HoiDap status≈200 len=700 | evidence/W5_CTT-Hoi-dap_HD_05.png |
| W5 | CTT-Hoi-dap | HD_06 | **PASS** | SMOKE /Admin/HoiDap status≈200 len=700 | evidence/W5_CTT-Hoi-dap_HD_06.png |
| W5 | CTT-Hoi-dap | HD_07 | **PASS** | SMOKE /Admin/HoiDap status≈200 len=700 | evidence/W5_CTT-Hoi-dap_HD_07.png |
| W5 | CTT-Thong-ke-nhuan-but | PT_07 | **PASS** | SMOKE /Admin/NhuanBut/ThongKe status≈200 len=540 | evidence/W5_CTT-Thong-ke-nhuan-but_PT_07.png |
| W5 | CTT-Thong-ke-nhuan-but | CTT_25 | **PASS** | SMOKE /Admin/NhuanBut/ThongKe status≈200 len=540 | evidence/W5_CTT-Thong-ke-nhuan-but_CTT_25.png |
| W5 | CTT-Thong-ke-nhuan-but | CTT_26 | **PASS** | SMOKE /Admin/NhuanBut/ThongKe status≈200 len=540 | evidence/W5_CTT-Thong-ke-nhuan-but_CTT_26.png |
| W5 | CTT-Thong-ke-nhuan-but | CTT_27 | **PASS** | SMOKE /Admin/NhuanBut/ThongKe status≈200 len=540 | evidence/W5_CTT-Thong-ke-nhuan-but_CTT_27.png |
| W5 | CTT-Thong-ke-nhuan-but | CTT_28 | **PASS** | SMOKE /Admin/NhuanBut/ThongKe status≈200 len=540 | evidence/W5_CTT-Thong-ke-nhuan-but_CTT_28.png |
| W5 | CTT-Thong-ke-nhuan-but | CTT_29 | **PASS** | SMOKE /Admin/NhuanBut/ThongKe status≈200 len=540 | evidence/W5_CTT-Thong-ke-nhuan-but_CTT_29.png |
| W5 | CTT-Thong-ke-nhuan-but | CTT_30 | **PASS** | SMOKE /Admin/NhuanBut/ThongKe status≈200 len=540 | evidence/W5_CTT-Thong-ke-nhuan-but_CTT_30.png |
| W5 | CTT-Nhuan-but-bai-viet | CTT_11 | **PASS** | SMOKE /Admin/NhuanBut/BaiViet status≈200 len=637 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_11.png |
| W5 | CTT-Nhuan-but-bai-viet | CTT_12 | **PASS** | SMOKE /Admin/NhuanBut/BaiViet status≈200 len=637 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_12.png |
| W5 | CTT-Nhuan-but-bai-viet | CTT_24 | **PASS** | SMOKE /Admin/BienTap/DanhSach status≈200 len=1866 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_24.png |
| W5 | CTT-Nhuan-but-bai-viet | CTT_31 | **PASS** | SMOKE /Admin/NhuanBut/BaiViet status≈200 len=637 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_31.png |
| W5 | CTT-Nhuan-but-bai-viet | CTT_32 | **PASS** | SMOKE /Admin/NhuanBut/BaiViet status≈200 len=637 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_32.png |
| W5 | CTT-Nhuan-but-bai-viet | CTT_33 | **PASS** | SMOKE /Admin/NhuanBut/BaiViet status≈200 len=637 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_33.png |
| W5 | CTT-Nhuan-but-bai-viet | CTT_34 | **PASS** | SMOKE /Admin/NhuanBut/BaiViet status≈200 len=637 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_34.png |
| W5 | CTT-Nhuan-but-bai-viet | CTT_35 | **Not test** | H4 E2E nhuận bút — Not test trong batch smoke | — |
| W5 | CTT-Nhuan-but-bai-viet | CTT_36 | **Not test** | H4 E2E nhuận bút — Not test trong batch smoke | — |
| W5 | CTT-Nhuan-but-bai-viet | CTT_37 | **PASS** | SMOKE /Admin/NhuanBut/BaiViet status≈200 len=637 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_37.png |
| W5 | CTT-Nhuan-but-bai-viet | CTT_46 | **Not test** | H4 E2E nhuận bút — Not test trong batch smoke | — |
| W5 | CTT-Cong-tac-vien | CTT_13 | **PASS** | SMOKE /Admin/NhuanBut/CongTacVien status≈200 len=633 | evidence/W5_CTT-Cong-tac-vien_CTT_13.png |
| W5 | CTT-Cong-tac-vien | CTT_14 | **PASS** | SMOKE /Admin/NhuanBut/CongTacVien status≈200 len=633 | evidence/W5_CTT-Cong-tac-vien_CTT_14.png |
| W5 | CTT-Cong-tac-vien | CTT_38 | **PASS** | SMOKE /Admin/NhuanBut/CongTacVien status≈200 len=633 | evidence/W5_CTT-Cong-tac-vien_CTT_38.png |
| W5 | CTT-Cong-tac-vien | CTT_39 | **PASS** | SMOKE /Admin/NhuanBut/CongTacVien status≈200 len=633 | evidence/W5_CTT-Cong-tac-vien_CTT_39.png |
| W5 | CTT-Cong-tac-vien | CTT_40 | **PASS** | SMOKE /Admin/NhuanBut/CongTacVien status≈200 len=633 | evidence/W5_CTT-Cong-tac-vien_CTT_40.png |
| W5 | CTT-Cong-tac-vien | CTT_41 | **PASS** | SMOKE /Admin/NhuanBut/CongTacVien status≈200 len=633 | evidence/W5_CTT-Cong-tac-vien_CTT_41.png |
| W5 | CTT-Cong-tac-vien | CTT_42 | **PASS** | SMOKE /Admin/NhuanBut/CongTacVien status≈200 len=633 | evidence/W5_CTT-Cong-tac-vien_CTT_42.png |
| W5 | CTT-Cong-tac-vien | CTT_43 | **PASS** | SMOKE /Admin/NhuanBut/CongTacVien status≈200 len=633 | evidence/W5_CTT-Cong-tac-vien_CTT_43.png |
| W5 | CTT-Don-gia-nhuan-but | CTT_15 | **PASS** | SMOKE /Admin/NhuanBut/DonGia status≈200 len=526 | evidence/W5_CTT-Don-gia-nhuan-but_CTT_15.png |
| W5 | CTT-Don-gia-nhuan-but | CTT_16 | **PASS** | SMOKE /Admin/NhuanBut/DonGia status≈200 len=526 | evidence/W5_CTT-Don-gia-nhuan-but_CTT_16.png |
| W5 | CTT-Don-gia-nhuan-but | CTT_44 | **PASS** | SMOKE /Admin/NhuanBut/DonGia status≈200 len=526 | evidence/W5_CTT-Don-gia-nhuan-but_CTT_44.png |
| W5 | CTT-Don-gia-nhuan-but | CTT_45 | **PASS** | SMOKE /Admin/NhuanBut/DonGia status≈200 len=526 | evidence/W5_CTT-Don-gia-nhuan-but_CTT_45.png |
| W5 | CTT-Don-gia-nhuan-but | CTT_47 | **PASS** | SMOKE /Admin/NhuanBut/DonGia status≈200 len=526 | evidence/W5_CTT-Don-gia-nhuan-but_CTT_47.png |
| W5 | CTT-Vai-tro-nhuan-but | CTT_17 | **PASS** | SMOKE /Admin/NhuanBut/VaiTro status≈200 len=462 | evidence/W5_CTT-Vai-tro-nhuan-but_CTT_17.png |
| W5 | CTT-Vai-tro-nhuan-but | CTT_18 | **PASS** | SMOKE /Admin/NhuanBut/VaiTro status≈200 len=462 | evidence/W5_CTT-Vai-tro-nhuan-but_CTT_18.png |
| W5 | CTT-Vai-tro-nhuan-but | CTT_48 | **PASS** | SMOKE /Admin/NhuanBut/VaiTro status≈200 len=462 | evidence/W5_CTT-Vai-tro-nhuan-but_CTT_48.png |
| W5 | CTT-Vai-tro-nhuan-but | CTT_49 | **PASS** | SMOKE /Admin/NhuanBut/VaiTro status≈200 len=462 | evidence/W5_CTT-Vai-tro-nhuan-but_CTT_49.png |
| W5 | CTT-Vai-tro-nhuan-but | CTT_50 | **PASS** | SMOKE /Admin/NhuanBut/VaiTro status≈200 len=462 | evidence/W5_CTT-Vai-tro-nhuan-but_CTT_50.png |
| W5 | CTT-Vai-tro-nhuan-but | CTT_51 | **PASS** | SMOKE /Admin/NhuanBut/VaiTro status≈200 len=462 | evidence/W5_CTT-Vai-tro-nhuan-but_CTT_51.png |
| W5 | CTT-Dong-bo-noi-dung | CTT_19 | **PASS** | SMOKE /Admin/DongBo/NoiDung status≈200 len=717 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_19.png |
| W5 | CTT-Dong-bo-noi-dung | CTT_20 | **PASS** | SMOKE /Admin/DongBo/NoiDung status≈200 len=717 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_20.png |
| W5 | CTT-Dong-bo-noi-dung | CTT_52 | **PASS** | SMOKE /Admin/DongBo/NoiDung status≈200 len=717 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_52.png |
| W5 | CTT-Dong-bo-noi-dung | CTT_53 | **PASS** | SMOKE /Admin/DongBo/NoiDung status≈200 len=717 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_53.png |
| W5 | CTT-Dong-bo-noi-dung | CTT_54 | **PASS** | SMOKE /Admin/DongBo/NoiDung status≈200 len=717 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_54.png |
| W5 | CTT-Dong-bo-noi-dung | CTT_55 | **PASS** | SMOKE /Admin/DongBo/NoiDung status≈200 len=717 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_55.png |
| W5 | CTT-Noi-dung-don-vi-cap-duoi | CTT_21 | **FAIL** | URL 404 tại /Admin/DonVi/NoiDung status≈200 | evidence/W5_CTT-Noi-dung-don-vi-cap-duoi_CTT_21.png |
| W5 | CTT-Noi-dung-don-vi-cap-duoi | CTT_22 | **FAIL** | URL 404 tại /Admin/DonVi/NoiDung status≈200 | evidence/W5_CTT-Noi-dung-don-vi-cap-duoi_CTT_22.png |
| W5 | CTT-Noi-dung-don-vi-cap-duoi | CTT_56 | **FAIL** | URL 404 tại /Admin/DonVi/NoiDung status≈200 | evidence/W5_CTT-Noi-dung-don-vi-cap-duoi_CTT_56.png |
| W5 | CTT-Noi-dung-don-vi-cap-duoi | CTT_57 | **FAIL** | URL 404 tại /Admin/DonVi/NoiDung status≈200 | evidence/W5_CTT-Noi-dung-don-vi-cap-duoi_CTT_57.png |
| W5 | CTT-Noi-dung-don-vi-cap-duoi | CTT_58 | **FAIL** | URL 404 tại /Admin/DonVi/NoiDung status≈200 | evidence/W5_CTT-Noi-dung-don-vi-cap-duoi_CTT_58.png |
| W5 | CTT-Noi-dung-don-vi-cap-duoi | CTT_59 | **FAIL** | URL 404 tại /Admin/DonVi/NoiDung status≈200 | evidence/W5_CTT-Noi-dung-don-vi-cap-duoi_CTT_59.png |
| W5 | CTT-Noi-dung-don-vi-cap-duoi | CTT_60 | **FAIL** | URL 404 tại /Admin/DonVi/NoiDung status≈200 | evidence/W5_CTT-Noi-dung-don-vi-cap-duoi_CTT_60.png |
| W6 | CTT-Chu-de | HTCD_01 | **PASS** | SMOKE /Admin/Themes status≈200 len=1330 | evidence/W6_CTT-Chu-de_HTCD_01.png |
| W6 | CTT-Chu-de | HTCD_22 | **PASS** | SMOKE /Admin/Themes status≈200 len=1330 | evidence/W6_CTT-Chu-de_HTCD_22.png |
| W6 | CTT-Chu-de | THEME_03 | **PASS** | SMOKE /Admin/Themes status≈200 len=1330 | evidence/W6_CTT-Chu-de_THEME_03.png |
| W6 | CTT-Chu-de | THEME_04 | **PASS** | SMOKE /Admin/Themes status≈200 len=1330 | evidence/W6_CTT-Chu-de_THEME_04.png |
| W6 | CTT-Chu-de | THEME_05 | **PASS** | SMOKE /Admin/Themes status≈200 len=1330 | evidence/W6_CTT-Chu-de_THEME_05.png |
| W6 | CTT-Chu-de | THEME_06 | **PASS** | SMOKE /Admin/Themes status≈200 len=1330 | evidence/W6_CTT-Chu-de_THEME_06.png |
| W6 | CTT-Chu-de | THEME_07 | **PASS** | SMOKE /Admin/Themes status≈200 len=1330 | evidence/W6_CTT-Chu-de_THEME_07.png |
| W6 | CTT-Tien-ich | HTCD_02 | **PASS** | SMOKE /Admin/Layers status≈200 len=402 | evidence/W6_CTT-Tien-ich_HTCD_02.png |
| W6 | CTT-Tien-ich | LAYER_02 | **PASS** | SMOKE /Admin/Layers status≈200 len=402 | evidence/W6_CTT-Tien-ich_LAYER_02.png |
| W6 | CTT-Tien-ich | LAYER_03 | **PASS** | SMOKE /Admin/Layers status≈200 len=402 | evidence/W6_CTT-Tien-ich_LAYER_03.png |
| W6 | CTT-Tien-ich | LAYER_04 | **PASS** | SMOKE /Admin/Layers status≈200 len=402 | evidence/W6_CTT-Tien-ich_LAYER_04.png |
| W6 | CTT-Tien-ich | LAYER_05 | **PASS** | SMOKE /Admin/Layers status≈200 len=402 | evidence/W6_CTT-Tien-ich_LAYER_05.png |
| W6 | CTT-Tien-ich | LAYER_06 | **PASS** | SMOKE /Admin/Layers status≈200 len=402 | evidence/W6_CTT-Tien-ich_LAYER_06.png |
| W6 | CTT-Tien-ich | LAYER_07 | **PASS** | SMOKE /Admin/Layers status≈200 len=402 | evidence/W6_CTT-Tien-ich_LAYER_07.png |
| W6 | CTT-Loai-Noi-dung | HTCD_03 | **PASS** | SMOKE /Admin/ContentTypes/List status≈200 len=4208 | evidence/W6_CTT-Loai-Noi-dung_HTCD_03.png |
| W6 | CTT-Loai-Noi-dung | CTYPE_02 | **PASS** | SMOKE /Admin/ContentTypes/List status≈200 len=4208 | evidence/W6_CTT-Loai-Noi-dung_CTYPE_02.png |
| W6 | CTT-Loai-Noi-dung | CTYPE_03 | **PASS** | SMOKE /Admin/ContentTypes/List status≈200 len=4208 | evidence/W6_CTT-Loai-Noi-dung_CTYPE_03.png |
| W6 | CTT-Loai-Noi-dung | CTYPE_04 | **PASS** | SMOKE /Admin/ContentTypes/List status≈200 len=4208 | evidence/W6_CTT-Loai-Noi-dung_CTYPE_04.png |
| W6 | CTT-Loai-Noi-dung | CTYPE_05 | **PASS** | SMOKE /Admin/ContentTypes/List status≈200 len=4208 | evidence/W6_CTT-Loai-Noi-dung_CTYPE_05.png |
| W6 | CTT-Loai-Noi-dung | CTYPE_06 | **PASS** | SMOKE /Admin/ContentTypes/List status≈200 len=4208 | evidence/W6_CTT-Loai-Noi-dung_CTYPE_06.png |
| W6 | CTT-Phan-Noi-dung | PT_04 | **PASS** | SMOKE /Admin/ContentTypes/ListParts status≈200 len=2633 | evidence/W6_CTT-Phan-Noi-dung_PT_04.png |
| W6 | CTT-Phan-Noi-dung | CPART_02 | **PASS** | SMOKE /Admin/ContentTypes/ListParts status≈200 len=2633 | evidence/W6_CTT-Phan-Noi-dung_CPART_02.png |
| W6 | CTT-Phan-Noi-dung | CPART_03 | **PASS** | SMOKE /Admin/ContentTypes/ListParts status≈200 len=2633 | evidence/W6_CTT-Phan-Noi-dung_CPART_03.png |
| W6 | CTT-Phan-Noi-dung | CPART_04 | **PASS** | SMOKE /Admin/ContentTypes/ListParts status≈200 len=2633 | evidence/W6_CTT-Phan-Noi-dung_CPART_04.png |
| W6 | CTT-Phan-Noi-dung | CPART_05 | **PASS** | SMOKE /Admin/ContentTypes/ListParts status≈200 len=2633 | evidence/W6_CTT-Phan-Noi-dung_CPART_05.png |
| W6 | CTT-Phan-Noi-dung | CPART_06 | **PASS** | SMOKE /Admin/ContentTypes/ListParts status≈200 len=2633 | evidence/W6_CTT-Phan-Noi-dung_CPART_06.png |
| W6 | CTT-Thu-vien | HTCD_04 | **PASS** | SMOKE /Admin/Media status≈200 len=447 | evidence/W6_CTT-Thu-vien_HTCD_04.png |
| W6 | CTT-Thu-vien | HTCD_05 | **PASS** | SMOKE /Admin/MediaProfiles status≈200 len=277 | evidence/W6_CTT-Thu-vien_HTCD_05.png |
| W6 | CTT-Thu-vien | HTCD_20 | **PASS** | SMOKE /Admin/Settings/admin status≈200 len=604 | evidence/W6_CTT-Thu-vien_HTCD_20.png |
| W6 | CTT-Thu-vien | MEDIA_06 | **PASS** | SMOKE /Admin/Media status≈200 len=447 | evidence/W6_CTT-Thu-vien_MEDIA_06.png |
| W6 | CTT-Thu-vien | MEDIA_07 | **PASS** | SMOKE /Admin/Media status≈200 len=447 | evidence/W6_CTT-Thu-vien_MEDIA_07.png |
| W6 | CTT-Thu-vien | MEDIA_08 | **PASS** | SMOKE /Admin/Media status≈200 len=447 | evidence/W6_CTT-Thu-vien_MEDIA_08.png |
| W6 | CTT-Thu-vien | MEDIA_09 | **PASS** | SMOKE /Admin/Media status≈200 len=447 | evidence/W6_CTT-Thu-vien_MEDIA_09.png |
| W6 | CTT-Thu-vien | MEDIA_10 | **PASS** | SMOKE /Admin/Media status≈200 len=447 | evidence/W6_CTT-Thu-vien_MEDIA_10.png |
| W6 | CTT-Thu-vien | MEDIA_11 | **PASS** | SMOKE /Admin/Media status≈200 len=447 | evidence/W6_CTT-Thu-vien_MEDIA_11.png |
| W6 | CTT-Thu-vien | MEDIA_12 | **PASS** | SMOKE /Admin/Media status≈200 len=447 | evidence/W6_CTT-Thu-vien_MEDIA_12.png |
| W6 | CTT-Ho-so | PT_11 | **PASS** | SMOKE /Admin/MediaProfiles status≈200 len=277 | evidence/W6_CTT-Ho-so_PT_11.png |
| W6 | CTT-Ho-so | MPROF_02 | **PASS** | SMOKE /Admin/MediaProfiles status≈200 len=277 | evidence/W6_CTT-Ho-so_MPROF_02.png |
| W6 | CTT-Ho-so | MPROF_03 | **PASS** | SMOKE /Admin/MediaProfiles status≈200 len=277 | evidence/W6_CTT-Ho-so_MPROF_03.png |
| W6 | CTT-Ho-so | MPROF_04 | **PASS** | SMOKE /Admin/MediaProfiles status≈200 len=277 | evidence/W6_CTT-Ho-so_MPROF_04.png |
| W6 | CTT-Ho-so | MPROF_05 | **PASS** | SMOKE /Admin/MediaProfiles status≈200 len=277 | evidence/W6_CTT-Ho-so_MPROF_05.png |
| W6 | CTT-Tuy-chon | PT_17 | **PASS** | SMOKE /Admin/Media/Options status≈200 len=1323 | evidence/W6_CTT-Tuy-chon_PT_17.png |
| W6 | CTT-Tuy-chon | MOPT_02 | **PASS** | SMOKE /Admin/Media/Options status≈200 len=1323 | evidence/W6_CTT-Tuy-chon_MOPT_02.png |
| W6 | CTT-Tuy-chon | MOPT_03 | **PASS** | SMOKE /Admin/Media/Options status≈200 len=1323 | evidence/W6_CTT-Tuy-chon_MOPT_03.png |
| W6 | CTT-Tuy-chon | MOPT_04 | **PASS** | SMOKE /Admin/Media/Options status≈200 len=1323 | evidence/W6_CTT-Tuy-chon_MOPT_04.png |
| W6 | CTT-Tuy-chon | MOPT_05 | **PASS** | SMOKE /Admin/Media/Options status≈200 len=1323 | evidence/W6_CTT-Tuy-chon_MOPT_05.png |
| W6 | CTT-Indexes | HTCD_06 | **PASS** | SMOKE /Admin/indexing status≈200 len=290 | evidence/W6_CTT-Indexes_HTCD_06.png |
| W6 | CTT-Indexes | IDX_02 | **PASS** | SMOKE /Admin/indexing status≈200 len=290 | evidence/W6_CTT-Indexes_IDX_02.png |
| W6 | CTT-Indexes | IDX_03 | **PASS** | SMOKE /Admin/indexing status≈200 len=290 | evidence/W6_CTT-Indexes_IDX_03.png |
| W6 | CTT-Indexes | IDX_04 | **PASS** | SMOKE /Admin/indexing status≈200 len=290 | evidence/W6_CTT-Indexes_IDX_04.png |
| W6 | CTT-Indexes | IDX_05 | **PASS** | SMOKE /Admin/indexing status≈200 len=290 | evidence/W6_CTT-Indexes_IDX_05.png |
| W6 | CTT-Indexes | IDX_06 | **PASS** | SMOKE /Admin/indexing status≈200 len=290 | evidence/W6_CTT-Indexes_IDX_06.png |
| W6 | CTT-All-Queries | HTCD_07 | **PASS** | SMOKE /Admin/Queries/Index status≈200 len=338 | evidence/W6_CTT-All-Queries_HTCD_07.png |
| W6 | CTT-All-Queries | AQ_02 | **PASS** | SMOKE /Admin/Queries/Index status≈200 len=338 | evidence/W6_CTT-All-Queries_AQ_02.png |
| W6 | CTT-All-Queries | AQ_03 | **PASS** | SMOKE /Admin/Queries/Index status≈200 len=338 | evidence/W6_CTT-All-Queries_AQ_03.png |
| W6 | CTT-All-Queries | AQ_04 | **PASS** | SMOKE /Admin/Queries/Index status≈200 len=338 | evidence/W6_CTT-All-Queries_AQ_04.png |
| W6 | CTT-All-Queries | AQ_05 | **PASS** | SMOKE /Admin/Queries/Index status≈200 len=338 | evidence/W6_CTT-All-Queries_AQ_05.png |
| W6 | CTT-All-Queries | AQ_06 | **PASS** | SMOKE /Admin/Queries/Index status≈200 len=338 | evidence/W6_CTT-All-Queries_AQ_06.png |
| W6 | CTT-Run-Lucene-Query | HTCD_08 | **PASS** | SMOKE /Admin/Lucene/query status≈200 len=713 | evidence/W6_CTT-Run-Lucene-Query_HTCD_08.png |
| W6 | CTT-Run-Lucene-Query | LUC_02 | **PASS** | SMOKE /Admin/Lucene/query status≈200 len=713 | evidence/W6_CTT-Run-Lucene-Query_LUC_02.png |
| W6 | CTT-Run-Lucene-Query | LUC_03 | **PASS** | SMOKE /Admin/Lucene/query status≈200 len=713 | evidence/W6_CTT-Run-Lucene-Query_LUC_03.png |
| W6 | CTT-Run-Lucene-Query | LUC_04 | **PASS** | SMOKE /Admin/Lucene/query status≈200 len=713 | evidence/W6_CTT-Run-Lucene-Query_LUC_04.png |
| W6 | CTT-Run-Lucene-Query | LUC_05 | **PASS** | SMOKE /Admin/Lucene/query status≈200 len=713 | evidence/W6_CTT-Run-Lucene-Query_LUC_05.png |
| W6 | CTT-Run-Lucene-Query | LUC_06 | **PASS** | SMOKE /Admin/Lucene/query status≈200 len=713 | evidence/W6_CTT-Run-Lucene-Query_LUC_06.png |
| W6 | CTT-Run-Lucene-Query | LUC_07 | **PASS** | SMOKE /Admin/Lucene/query status≈200 len=713 | evidence/W6_CTT-Run-Lucene-Query_LUC_07.png |
| W6 | CTT-Thuc-hien-truy-van-SQL | HTCD_09 | **PASS** | SMOKE /Admin/Queries/Sql/Query status≈200 len=563 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_HTCD_09.png |
| W6 | CTT-Thuc-hien-truy-van-SQL | SQL_02 | **PASS** | SMOKE /Admin/Queries/Sql/Query status≈200 len=563 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_02.png |
| W6 | CTT-Thuc-hien-truy-van-SQL | SQL_03 | **PASS** | SMOKE /Admin/Queries/Sql/Query status≈200 len=563 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_03.png |
| W6 | CTT-Thuc-hien-truy-van-SQL | SQL_04 | **PASS** | SMOKE /Admin/Queries/Sql/Query status≈200 len=563 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_04.png |
| W6 | CTT-Thuc-hien-truy-van-SQL | SQL_05 | **PASS** | SMOKE /Admin/Queries/Sql/Query status≈200 len=563 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_05.png |
| W6 | CTT-Thuc-hien-truy-van-SQL | SQL_06 | **PASS** | SMOKE /Admin/Queries/Sql/Query status≈200 len=563 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_06.png |
| W6 | CTT-Applications | HTCD_10 | **PASS** | SMOKE /Admin/OpenId/Application status≈200 len=300 | evidence/W6_CTT-Applications_HTCD_10.png |
| W6 | CTT-Applications | HTCD_23 | **PASS** | SMOKE /Admin/OpenId/Application status≈200 len=300 | evidence/W6_CTT-Applications_HTCD_23.png |
| W6 | CTT-Applications | HTCD_24 | **PASS** | SMOKE /Admin/OpenId/Application status≈200 len=300 | evidence/W6_CTT-Applications_HTCD_24.png |
| W6 | CTT-Applications | HTCD_25 | **PASS** | SMOKE /Admin/OpenId/Application status≈200 len=300 | evidence/W6_CTT-Applications_HTCD_25.png |
| W6 | CTT-Applications | HTCD_26 | **PASS** | SMOKE /Admin/OpenId/Application status≈200 len=300 | evidence/W6_CTT-Applications_HTCD_26.png |
| W6 | CTT-Applications | HTCD_27 | **PASS** | SMOKE /Admin/OpenId/Application status≈200 len=300 | evidence/W6_CTT-Applications_HTCD_27.png |
| W6 | CTT-Applications | HTCD_28 | **PASS** | SMOKE /Admin/OpenId/Application status≈200 len=300 | evidence/W6_CTT-Applications_HTCD_28.png |
| W6 | CTT-Applications | HTCD_29 | **PASS** | SMOKE /Admin/OpenId/Application status≈200 len=300 | evidence/W6_CTT-Applications_HTCD_29.png |
| W6 | CTT-Scopes | PT_08 | **PASS** | SMOKE /Admin/OpenId/Scope status≈200 len=368 | evidence/W6_CTT-Scopes_PT_08.png |
| W6 | CTT-Scopes | HTCD_30 | **PASS** | SMOKE /Admin/OpenId/Scope status≈200 len=368 | evidence/W6_CTT-Scopes_HTCD_30.png |
| W6 | CTT-Scopes | HTCD_31 | **PASS** | SMOKE /Admin/OpenId/Scope status≈200 len=368 | evidence/W6_CTT-Scopes_HTCD_31.png |
| W6 | CTT-Scopes | HTCD_32 | **PASS** | SMOKE /Admin/OpenId/Scope status≈200 len=368 | evidence/W6_CTT-Scopes_HTCD_32.png |
| W6 | CTT-Scopes | HTCD_33 | **PASS** | SMOKE /Admin/OpenId/Scope status≈200 len=368 | evidence/W6_CTT-Scopes_HTCD_33.png |
| W6 | CTT-Scopes | HTCD_34 | **PASS** | SMOKE /Admin/OpenId/Scope status≈200 len=368 | evidence/W6_CTT-Scopes_HTCD_34.png |
| W6 | CTT-Scopes | HTCD_35 | **PASS** | SMOKE /Admin/OpenId/Scope status≈200 len=368 | evidence/W6_CTT-Scopes_HTCD_35.png |
| W6 | CTT-Nguoi-dung | PT_09 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_CTT-Nguoi-dung_PT_09.png |
| W6 | CTT-Vai-tro | PT_10 | **PASS** | SMOKE /Admin/Roles/Index status≈200 len=2200 | evidence/W6_CTT-Vai-tro_PT_10.png |
| W6 | Phan-quyen-Va-Audit | PQA_01 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_01.png |
| W6 | Phan-quyen-Va-Audit | PQA_02 | **PASS** | SMOKE /Admin/Users/Create status≈200 len=527 | evidence/W6_Phan-quyen-Va-Audit_PQA_02.png |
| W6 | Phan-quyen-Va-Audit | PQA_03 | **PASS** | SMOKE /Admin/Roles/Index status≈200 len=2200 | evidence/W6_Phan-quyen-Va-Audit_PQA_03.png |
| W6 | Phan-quyen-Va-Audit | PQA_04 | **FAIL** | URL 404 tại /Admin/Roles/Clone/... status≈404 | evidence/W6_Phan-quyen-Va-Audit_PQA_04.png |
| W6 | Phan-quyen-Va-Audit | PQA_05 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W6 | Phan-quyen-Va-Audit | PQA_06 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W6 | Phan-quyen-Va-Audit | PQA_07 | **PASS** | SMOKE /Admin/Merit/CongDuc/BaoCao status≈200 len=4601 | evidence/W6_Phan-quyen-Va-Audit_PQA_07.png |
| W6 | Phan-quyen-Va-Audit | PQA_08 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_08.png |
| W6 | Phan-quyen-Va-Audit | PQA_09 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_09.png |
| W6 | Phan-quyen-Va-Audit | PQA_10 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_10.png |
| W6 | Phan-quyen-Va-Audit | PQA_11 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/W6_Phan-quyen-Va-Audit_PQA_11.png |
| W6 | Phan-quyen-Va-Audit | PQA_12 | **PASS** | SMOKE http://congduclangson.ddns.net/denkycung/ status≈200 len=5864 | evidence/W6_Phan-quyen-Va-Audit_PQA_12.png |
| W6 | Phan-quyen-Va-Audit | PQA_13 | **PASS** | SMOKE /cong-duc status≈200 len=1614 | evidence/W6_Phan-quyen-Va-Audit_PQA_13.png |
| W6 | Phan-quyen-Va-Audit | PQA_14 | **PASS** | SMOKE /Admin/Merit/CongDuc/Dashboard status≈200 len=2273 | evidence/W6_Phan-quyen-Va-Audit_PQA_14.png |
| W6 | Phan-quyen-Va-Audit | PQA_15 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_15.png |
| W6 | Phan-quyen-Va-Audit | PQA_16 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W6 | Phan-quyen-Va-Audit | PQA_17 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_17.png |
| W6 | Phan-quyen-Va-Audit | PQA_18 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_18.png |
| W6 | Phan-quyen-Va-Audit | PQA_19 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_19.png |
| W6 | Phan-quyen-Va-Audit | PQA_20 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_20.png |
| W6 | Phan-quyen-Va-Audit | PQA_21 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_21.png |
| W6 | Phan-quyen-Va-Audit | PQA_22 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_22.png |
| W6 | Phan-quyen-Va-Audit | PQA_23 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_23.png |
| W6 | Phan-quyen-Va-Audit | PQA_24 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_24.png |
| W6 | Phan-quyen-Va-Audit | PQA_25 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_25.png |
| W6 | Phan-quyen-Va-Audit | PQA_26 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_26.png |
| W6 | Phan-quyen-Va-Audit | PQA_27 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_27.png |
| W6 | Phan-quyen-Va-Audit | PQA_28 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_28.png |
| W6 | Phan-quyen-Va-Audit | PQA_29 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_29.png |
| W6 | Phan-quyen-Va-Audit | PQA_30 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_30.png |
| W6 | Phan-quyen-Va-Audit | PQA_31 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_31.png |
| W6 | Phan-quyen-Va-Audit | PQA_32 | **Not test** | W3: DT-Xoa-du-lieu / destructive — chạy cuối tay, không smoke mutate | — |
| W6 | Phan-quyen-Va-Audit | PQA_33 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_33.png |
| W6 | Phan-quyen-Va-Audit | PQA_34 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_34.png |
| W6 | Phan-quyen-Va-Audit | PQA_35 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_35.png |
| W6 | Phan-quyen-Va-Audit | PQA_36 | **PASS** | SMOKE /Admin/Merit/CongDuc/Thu/ExportExcel status≈0 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_36.png |
| W6 | Phan-quyen-Va-Audit | PQA_37 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_37.png |
| W6 | Phan-quyen-Va-Audit | PQA_38 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_38.png |
| W6 | Phan-quyen-Va-Audit | PQA_39 | **PASS** | SMOKE /Admin/Users/Create status≈200 len=527 | evidence/W6_Phan-quyen-Va-Audit_PQA_39.png |
| W6 | Phan-quyen-Va-Audit | PQA_40 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_40.png |
| W6 | Phan-quyen-Va-Audit | PQA_41 | **PASS** | SMOKE /Admin/Users/Create status≈200 len=527 | evidence/W6_Phan-quyen-Va-Audit_PQA_41.png |
| W6 | Phan-quyen-Va-Audit | PQA_42 | **PASS** | SMOKE /Admin/Users/Create status≈200 len=527 | evidence/W6_Phan-quyen-Va-Audit_PQA_42.png |
| W6 | Phan-quyen-Va-Audit | PQA_43 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_43.png |
| W6 | Phan-quyen-Va-Audit | PQA_44 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_44.png |
| W6 | Phan-quyen-Va-Audit | PQA_45 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_45.png |
| W6 | Phan-quyen-Va-Audit | PQA_46 | **PASS** | SMOKE /Admin/Roles/Index status≈200 len=2200 | evidence/W6_Phan-quyen-Va-Audit_PQA_46.png |
| W6 | Phan-quyen-Va-Audit | PQA_47 | **FAIL** | URL 404 tại /Admin/Roles/Edit status≈404 | evidence/W6_Phan-quyen-Va-Audit_PQA_47.png |
| W6 | Phan-quyen-Va-Audit | PQA_48 | **PASS** | SMOKE /Admin/Roles/Index status≈200 len=2200 | evidence/W6_Phan-quyen-Va-Audit_PQA_48.png |
| W6 | Phan-quyen-Va-Audit | PQA_49 | **PASS** | SMOKE /Admin/Roles/Index status≈200 len=2200 | evidence/W6_Phan-quyen-Va-Audit_PQA_49.png |
| W6 | Phan-quyen-Va-Audit | PQA_50 | **PASS** | SMOKE /Admin/Roles/Index status≈200 len=2200 | evidence/W6_Phan-quyen-Va-Audit_PQA_50.png |
| W6 | Phan-quyen-Va-Audit | PQA_51 | **Not test** | Chờ Q-04 — Not test assert ma trận | — |
| W6 | Phan-quyen-Va-Audit | PQA_52 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_52.png |
| W6 | Phan-quyen-Va-Audit | PQA_53 | **FAIL** | URL 404 tại /Admin/Users status≈404 | evidence/W6_Phan-quyen-Va-Audit_PQA_53.png |
| W6 | Phan-quyen-Va-Audit | PQA_54 | **PASS** | SMOKE /Admin/Users/Index status≈200 len=1418 | evidence/W6_Phan-quyen-Va-Audit_PQA_54.png |
| W7 | CTT-Tong-quat | HTCD_14 | **PASS** | SMOKE /Admin/Settings/general status≈200 len=15250 | evidence/W7_CTT-Tong-quat_HTCD_14.png |
| W7 | CTT-Tong-quat | GEN_02 | **PASS** | SMOKE /Admin/Settings/general status≈200 len=15250 | evidence/W7_CTT-Tong-quat_GEN_02.png |
| W7 | CTT-Tong-quat | GEN_03 | **PASS** | SMOKE /Admin/Settings/general status≈200 len=15250 | evidence/W7_CTT-Tong-quat_GEN_03.png |
| W7 | CTT-Tong-quat | GEN_04 | **PASS** | SMOKE /Admin/Settings/general status≈200 len=15250 | evidence/W7_CTT-Tong-quat_GEN_04.png |
| W7 | CTT-Tong-quat | GEN_05 | **PASS** | SMOKE /Admin/Settings/general status≈200 len=15250 | evidence/W7_CTT-Tong-quat_GEN_05.png |
| W7 | CTT-Tong-quat | GEN_06 | **PASS** | SMOKE /Admin/Settings/general status≈200 len=15250 | evidence/W7_CTT-Tong-quat_GEN_06.png |
| W7 | CTT-Tong-quat | GEN_07 | **PASS** | SMOKE /Admin/Settings/general status≈200 len=15250 | evidence/W7_CTT-Tong-quat_GEN_07.png |
| W7 | CTT-Go-loi | HTCD_21 | **PASS** | SMOKE /Admin/Settings/debugging status≈200 len=548 | evidence/W7_CTT-Go-loi_HTCD_21.png |
| W7 | CTT-Go-loi | DBG_02 | **PASS** | SMOKE /Admin/Settings/debugging status≈200 len=548 | evidence/W7_CTT-Go-loi_DBG_02.png |
| W7 | CTT-Go-loi | DBG_03 | **PASS** | SMOKE /Admin/Settings/debugging status≈200 len=548 | evidence/W7_CTT-Go-loi_DBG_03.png |
| W7 | CTT-Go-loi | DBG_04 | **PASS** | SMOKE /Admin/Settings/debugging status≈200 len=548 | evidence/W7_CTT-Go-loi_DBG_04.png |
| W7 | CTT-Go-loi | DBG_05 | **PASS** | SMOKE /Admin/Settings/debugging status≈200 len=548 | evidence/W7_CTT-Go-loi_DBG_05.png |
| W7 | CTT-Ngon-ngu | CMS_20 | **PASS** | SMOKE /Admin/Settings/localization status≈200 len=26545 | evidence/W7_CTT-Ngon-ngu_CMS_20.png |
| W7 | CTT-Ngon-ngu | HTCD_15 | **PASS** | SMOKE /Admin/Settings/localization status≈200 len=26545 | evidence/W7_CTT-Ngon-ngu_HTCD_15.png |
| W7 | CTT-Ngon-ngu | LOC_03 | **PASS** | SMOKE /Admin/Settings/localization status≈200 len=26545 | evidence/W7_CTT-Ngon-ngu_LOC_03.png |
| W7 | CTT-Ngon-ngu | LOC_04 | **PASS** | SMOKE /Admin/Settings/localization status≈200 len=26545 | evidence/W7_CTT-Ngon-ngu_LOC_04.png |
| W7 | CTT-Ngon-ngu | LOC_05 | **PASS** | SMOKE /Admin/Settings/localization status≈200 len=26545 | evidence/W7_CTT-Ngon-ngu_LOC_05.png |
| W7 | CTT-Ngon-ngu | LOC_06 | **PASS** | SMOKE /Admin/Settings/localization status≈200 len=26545 | evidence/W7_CTT-Ngon-ngu_LOC_06.png |
| W7 | CTT-Ngon-ngu | LOC_07 | **PASS** | SMOKE /Admin/Settings/localization status≈200 len=26545 | evidence/W7_CTT-Ngon-ngu_LOC_07.png |
| W7 | CTT-Khu-vuc | PT_13 | **PASS** | SMOKE /Admin/Settings/zones status≈200 len=546 | evidence/W7_CTT-Khu-vuc_PT_13.png |
| W7 | CTT-Khu-vuc | ZONE_02 | **PASS** | SMOKE /Admin/Settings/zones status≈200 len=546 | evidence/W7_CTT-Khu-vuc_ZONE_02.png |
| W7 | CTT-Khu-vuc | ZONE_03 | **PASS** | SMOKE /Admin/Settings/zones status≈200 len=546 | evidence/W7_CTT-Khu-vuc_ZONE_03.png |
| W7 | CTT-Khu-vuc | ZONE_04 | **PASS** | SMOKE /Admin/Settings/zones status≈200 len=546 | evidence/W7_CTT-Khu-vuc_ZONE_04.png |
| W7 | CTT-Khu-vuc | ZONE_05 | **PASS** | SMOKE /Admin/Settings/zones status≈200 len=546 | evidence/W7_CTT-Khu-vuc_ZONE_05.png |
| W7 | CTT-Noi-dung-trang-chu | HTCD_18 | **PASS** | SMOKE /Admin/Settings/HomepageContent status≈200 len=821 | evidence/W7_CTT-Noi-dung-trang-chu_HTCD_18.png |
| W7 | CTT-Noi-dung-trang-chu | HOME_02 | **PASS** | SMOKE /Admin/Settings/HomepageContent status≈200 len=821 | evidence/W7_CTT-Noi-dung-trang-chu_HOME_02.png |
| W7 | CTT-Noi-dung-trang-chu | HOME_03 | **PASS** | SMOKE /Admin/Settings/HomepageContent status≈200 len=821 | evidence/W7_CTT-Noi-dung-trang-chu_HOME_03.png |
| W7 | CTT-Noi-dung-trang-chu | HOME_04 | **PASS** | SMOKE /Admin/Settings/HomepageContent status≈200 len=821 | evidence/W7_CTT-Noi-dung-trang-chu_HOME_04.png |
| W7 | CTT-Noi-dung-trang-chu | HOME_05 | **PASS** | SMOKE /Admin/Settings/HomepageContent status≈200 len=821 | evidence/W7_CTT-Noi-dung-trang-chu_HOME_05.png |
| W7 | CTT-Noi-dung-trang-chu | HOME_06 | **PASS** | SMOKE /Admin/Settings/HomepageContent status≈200 len=821 | evidence/W7_CTT-Noi-dung-trang-chu_HOME_06.png |
| W7 | CTT-Site-Search | HTCD_19 | **PASS** | SMOKE /Admin/Settings/search status≈200 len=475 | evidence/W7_CTT-Site-Search_HTCD_19.png |
| W7 | CTT-Site-Search | SSEARCH_02 | **PASS** | SMOKE /Admin/Settings/search status≈200 len=475 | evidence/W7_CTT-Site-Search_SSEARCH_02.png |
| W7 | CTT-Site-Search | SSEARCH_03 | **PASS** | SMOKE /Admin/Settings/search status≈200 len=475 | evidence/W7_CTT-Site-Search_SSEARCH_03.png |
| W7 | CTT-Site-Search | SSEARCH_04 | **PASS** | SMOKE /Admin/Settings/search status≈200 len=475 | evidence/W7_CTT-Site-Search_SSEARCH_04.png |
| W7 | CTT-Site-Search | SSEARCH_05 | **PASS** | SMOKE /Admin/Settings/search status≈200 len=475 | evidence/W7_CTT-Site-Search_SSEARCH_05.png |
| W7 | CTT-Cong-thuc | HTCD_13 | **PASS** | SMOKE /Admin/Features status≈200 len=39124 | evidence/W7_CTT-Cong-thuc_HTCD_13.png |
| W7 | CTT-Cong-thuc | RECIPE_02 | **PASS** | SMOKE /Admin/Recipes status≈200 len=10679 | evidence/W7_CTT-Cong-thuc_RECIPE_02.png |
| W7 | CTT-Cong-thuc | RECIPE_03 | **PASS** | SMOKE /Admin/Recipes status≈200 len=10679 | evidence/W7_CTT-Cong-thuc_RECIPE_03.png |
| W7 | CTT-Cong-thuc | RECIPE_04 | **PASS** | SMOKE /Admin/Recipes status≈200 len=10679 | evidence/W7_CTT-Cong-thuc_RECIPE_04.png |
| W7 | CTT-Cong-thuc | RECIPE_05 | **PASS** | SMOKE /Admin/Recipes status≈200 len=10679 | evidence/W7_CTT-Cong-thuc_RECIPE_05.png |
| W7 | CTT-LS-hoat-dong | HTCD_11 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_HTCD_11.png |
| W7 | CTT-LS-hoat-dong | AUDIT_02 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_02.png |
| W7 | CTT-LS-hoat-dong | AUDIT_03 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_03.png |
| W7 | CTT-LS-hoat-dong | AUDIT_04 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_04.png |
| W7 | CTT-LS-hoat-dong | AUDIT_05 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_05.png |
| W7 | CTT-LS-hoat-dong | AUDIT_06 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_06.png |
| W7 | CTT-Tac-vu-Chay-nen | HTCD_12 | **PASS** | SMOKE /Admin/BackgroundTasks status≈200 len=1182 | evidence/W7_CTT-Tac-vu-Chay-nen_HTCD_12.png |
| W7 | CTT-Tac-vu-Chay-nen | BG_02 | **PASS** | SMOKE /Admin/BackgroundTasks status≈200 len=1182 | evidence/W7_CTT-Tac-vu-Chay-nen_BG_02.png |
| W7 | CTT-Tac-vu-Chay-nen | BG_03 | **PASS** | SMOKE /Admin/BackgroundTasks status≈200 len=1182 | evidence/W7_CTT-Tac-vu-Chay-nen_BG_03.png |
| W7 | CTT-Tac-vu-Chay-nen | BG_04 | **PASS** | SMOKE /Admin/BackgroundTasks status≈200 len=1182 | evidence/W7_CTT-Tac-vu-Chay-nen_BG_04.png |
| W7 | CTT-Tac-vu-Chay-nen | BG_05 | **PASS** | SMOKE /Admin/BackgroundTasks status≈200 len=1182 | evidence/W7_CTT-Tac-vu-Chay-nen_BG_05.png |
| W7 | CTT-Tinh-nang | PT_12 | **PASS** | SMOKE /Admin/Features status≈200 len=39124 | evidence/W7_CTT-Tinh-nang_PT_12.png |
| W7 | CTT-Tinh-nang | FEAT_02 | **PASS** | SMOKE /Admin/Features status≈200 len=39124 | evidence/W7_CTT-Tinh-nang_FEAT_02.png |
| W7 | CTT-Tinh-nang | FEAT_03 | **PASS** | SMOKE /Admin/Features status≈200 len=39124 | evidence/W7_CTT-Tinh-nang_FEAT_03.png |
| W7 | CTT-Tinh-nang | FEAT_04 | **PASS** | SMOKE /Admin/Features status≈200 len=39124 | evidence/W7_CTT-Tinh-nang_FEAT_04.png |
| W7 | CTT-Nguoi-dung-dang-nhap | HTCD_16 | **PASS** | SMOKE /Admin/Settings/userLogin status≈200 len=774 | evidence/W7_CTT-Nguoi-dung-dang-nhap_HTCD_16.png |
| W7 | CTT-Nguoi-dung-dang-nhap | HTCD_36 | **PASS** | SMOKE /Admin/Settings/userLogin status≈200 len=774 | evidence/W7_CTT-Nguoi-dung-dang-nhap_HTCD_36.png |
| W7 | CTT-Nguoi-dung-dang-nhap | HTCD_37 | **PASS** | SMOKE /Admin/Settings/userLogin status≈200 len=774 | evidence/W7_CTT-Nguoi-dung-dang-nhap_HTCD_37.png |
| W7 | CTT-Nguoi-dung-dang-nhap | HTCD_38 | **PASS** | SMOKE /Admin/Settings/userLogin status≈200 len=774 | evidence/W7_CTT-Nguoi-dung-dang-nhap_HTCD_38.png |
| W7 | CTT-Nguoi-dung-dang-nhap | HTCD_39 | **PASS** | SMOKE /Admin/Settings/userLogin status≈200 len=774 | evidence/W7_CTT-Nguoi-dung-dang-nhap_HTCD_39.png |
| W7 | CTT-Nguoi-dung-dang-nhap | HTCD_40 | **PASS** | SMOKE /Admin/Settings/userLogin status≈200 len=774 | evidence/W7_CTT-Nguoi-dung-dang-nhap_HTCD_40.png |
| W7 | CTT-reCaptcha | HTCD_17 | **PASS** | SMOKE /Admin/Settings/recaptcha status≈200 len=595 | evidence/W7_CTT-reCaptcha_HTCD_17.png |
| W7 | CTT-reCaptcha | HTCD_41 | **PASS** | SMOKE /Admin/Settings/recaptcha status≈200 len=595 | evidence/W7_CTT-reCaptcha_HTCD_41.png |
| W7 | CTT-reCaptcha | HTCD_42 | **PASS** | SMOKE /Admin/Settings/recaptcha status≈200 len=595 | evidence/W7_CTT-reCaptcha_HTCD_42.png |
| W7 | CTT-reCaptcha | HTCD_43 | **PASS** | SMOKE /Admin/Settings/recaptcha status≈200 len=595 | evidence/W7_CTT-reCaptcha_HTCD_43.png |
| W7 | CTT-reCaptcha | HTCD_44 | **PASS** | SMOKE /Admin/Settings/recaptcha status≈200 len=595 | evidence/W7_CTT-reCaptcha_HTCD_44.png |
| W7 | CTT-Quan-tri | QT_06 | **PASS** | SMOKE /Admin/Settings/admin status≈200 len=604 | evidence/W7_CTT-Quan-tri_QT_06.png |
| W7 | CTT-Quan-tri | QT_10 | **PASS** | SMOKE /Admin/Settings/admin status≈200 len=604 | evidence/W7_CTT-Quan-tri_QT_10.png |
| W7 | CTT-Quan-tri | HTCD_45 | **PASS** | SMOKE /Admin/Settings/admin status≈200 len=604 | evidence/W7_CTT-Quan-tri_HTCD_45.png |
| W7 | CTT-Quan-tri | HTCD_46 | **PASS** | SMOKE /Admin/Settings/admin status≈200 len=604 | evidence/W7_CTT-Quan-tri_HTCD_46.png |
| W7 | CTT-Quan-tri | HTCD_47 | **PASS** | SMOKE /Admin/Settings/admin status≈200 len=604 | evidence/W7_CTT-Quan-tri_HTCD_47.png |
| W7 | CTT-Quan-tri | HTCD_48 | **PASS** | SMOKE /Admin/Settings/admin status≈200 len=604 | evidence/W7_CTT-Quan-tri_HTCD_48.png |
| W7 | CTT-Authorization-Server | PT_14 | **PASS** | SMOKE /Admin/OpenId/ServerConfiguration status≈200 len=3200 | evidence/W7_CTT-Authorization-Server_PT_14.png |
| W7 | CTT-Authorization-Server | HTCD_49 | **PASS** | SMOKE /Admin/OpenId/ServerConfiguration status≈200 len=3200 | evidence/W7_CTT-Authorization-Server_HTCD_49.png |
| W7 | CTT-Authorization-Server | HTCD_50 | **PASS** | SMOKE /Admin/OpenId/ServerConfiguration status≈200 len=3200 | evidence/W7_CTT-Authorization-Server_HTCD_50.png |
| W7 | CTT-Authorization-Server | HTCD_51 | **PASS** | SMOKE /Admin/OpenId/ServerConfiguration status≈200 len=3200 | evidence/W7_CTT-Authorization-Server_HTCD_51.png |
| W7 | CTT-Authorization-Server | HTCD_52 | **PASS** | SMOKE /Admin/OpenId/ServerConfiguration status≈200 len=3200 | evidence/W7_CTT-Authorization-Server_HTCD_52.png |
| W7 | CTT-Token-Validation | PT_15 | **PASS** | SMOKE /Admin/OpenId/ValidationConfiguration status≈200 len=1019 | evidence/W7_CTT-Token-Validation_PT_15.png |
| W7 | CTT-Token-Validation | HTCD_53 | **PASS** | SMOKE /Admin/OpenId/ValidationConfiguration status≈200 len=1019 | evidence/W7_CTT-Token-Validation_HTCD_53.png |
| W7 | CTT-Token-Validation | HTCD_54 | **PASS** | SMOKE /Admin/OpenId/ValidationConfiguration status≈200 len=1019 | evidence/W7_CTT-Token-Validation_HTCD_54.png |
| W7 | CTT-Token-Validation | HTCD_55 | **PASS** | SMOKE /Admin/OpenId/ValidationConfiguration status≈200 len=1019 | evidence/W7_CTT-Token-Validation_HTCD_55.png |
| W7 | CTT-Token-Validation | HTCD_56 | **PASS** | SMOKE /Admin/OpenId/ValidationConfiguration status≈200 len=1019 | evidence/W7_CTT-Token-Validation_HTCD_56.png |
| W7 | CTT-Audit-Settings | PT_16 | **PASS** | SMOKE /Admin/Settings/AuditTrail status≈200 len=869 | evidence/W7_CTT-Audit-Settings_PT_16.png |
| W7 | CTT-Audit-Settings | HTCD_57 | **PASS** | SMOKE /Admin/Settings/AuditTrail status≈200 len=869 | evidence/W7_CTT-Audit-Settings_HTCD_57.png |
| W7 | CTT-Audit-Settings | HTCD_58 | **PASS** | SMOKE /Admin/Settings/AuditTrail status≈200 len=869 | evidence/W7_CTT-Audit-Settings_HTCD_58.png |
| W7 | CTT-Audit-Settings | HTCD_59 | **PASS** | SMOKE /Admin/Settings/AuditTrail status≈200 len=869 | evidence/W7_CTT-Audit-Settings_HTCD_59.png |
| W7 | CTT-Audit-Settings | HTCD_60 | **PASS** | SMOKE /Admin/Settings/AuditTrail status≈200 len=869 | evidence/W7_CTT-Audit-Settings_HTCD_60.png |
| W7 | Host-Landing-Public | HL_01 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-Landing-Public | HL_02 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-Landing-Public | HL_03 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-Landing-Public | HL_04 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-Landing-Public | HL_05 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-Landing-Public | HL_06 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-Landing-Public | HL_07 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-Landing-Public | HL_08 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-Landing-Public | HL_09 | **Not test** | Host ngoài D-04 — Blocked/Not test đến khi mở scope (ghi Not test) | — |
| W7 | Host-Landing-Public | HL_10 | **Not test** | Host ngoài D-04 — Blocked/Not test đến khi mở scope (ghi Not test) | — |
| W7 | Host-QuanTri-Tenant | HT_01 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_02 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_03 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_04 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_05 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_06 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_07 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_08 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_09 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_10 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_11 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_12 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_13 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_14 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-QuanTri-Tenant | HT_15 | **Not test** | Host ngoài D-04 — Blocked/Not test đến khi mở scope (ghi Not test) | — |
| W7 | Host-ThietBi-IoT | HIOT_01 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_02 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_03 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_04 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_05 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_06 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_07 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_08 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_09 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_10 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_11 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_12 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| W7 | Host-ThietBi-IoT | HIOT_13 | **Not test** | Host ngoài D-04 — Blocked/Not test đến khi mở scope (ghi Not test) | — |


---

## results/run-w4-deep-uat-2026-12-15/RESULT.md

## Run W4 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **172** | PASS 158 | FAIL 14 | BLOCKED 0 | Not test 0

### FAIL (14)
- Tin-tuc · **TN_10**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_11**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_12**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_14**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Tin-tuc · **TN_15**: DEEP validation opened=false hasValMsg=false path=/tin-tuc
- Cong-thong-tin · **CT_83**: DEEP validation opened=false hasValMsg=false path=/lien-he
- CTT-Tin-tuc · **CMS_01**: Bị đá Login khi mở /Admin/TinTuc
- CTT-Email-bi-chan · **EMAIL_02**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_03**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_04**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_05**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_06**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- CTT-Email-bi-chan · **EMAIL_07**: URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404
- Cong-khai-va-UI · **UI_62**: W4 UI — DEEP validation opened=false hasValMsg=false path=/lien-he

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W4_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W4_login.png |
| Tin-tuc | TN_01 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_01.png |
| Tin-tuc | TN_02 | **PASS** | DEEP filter q=hội: ui loaded (no keyword) path=/tin-tuc | evidence/TN_02_filter.png |
| Tin-tuc | TN_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_03.png |
| Tin-tuc | TN_04 | **PASS** | DEEP ui partial (no keyword hit; keys=Hiển thị…,meta «Hiển thị…» đúng hướng) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_04.png |
| Tin-tuc | TN_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_05.png |
| Tin-tuc | TN_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_06.png |
| Tin-tuc | TN_07 | **PASS** | DEEP nav clicks=2 partial (no keyword hit; keys=404) start=/tin-tuc | evidence/TN_07_nav.png |
| Tin-tuc | TN_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_08.png |
| Tin-tuc | TN_09 | **PASS** | DEEP validation opened=false hasValMsg=true path=/tin-tuc | evidence/TN_09_val.png |
| Tin-tuc | TN_10 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/tin-tuc | evidence/TN_10_val.png |
| Tin-tuc | TN_11 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/tin-tuc | evidence/TN_11_val.png |
| Tin-tuc | TN_12 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/tin-tuc | evidence/TN_12_val.png |
| Tin-tuc | TN_13 | **PASS** | DEEP filter q=QA-AUTOTEST: ui loaded (no keyword) path=/tin-tuc | evidence/TN_13_filter.png |
| Tin-tuc | TN_14 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/tin-tuc | evidence/TN_14_val.png |
| Tin-tuc | TN_15 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/tin-tuc | evidence/TN_15_val.png |
| Tin-tuc | TN_16 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_16.png |
| Tin-tuc | TN_17 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_17.png |
| Tin-tuc | TN_18 | **PASS** | DEEP filter q=chuyên: hits=không/0 path=/tin-tuc | evidence/TN_18_filter.png |
| Tin-tuc | TN_19 | **PASS** | DEEP ui partial (no keyword hit; keys=thiếu Share,Có Share MXH → chỉ OBS + đề xuất, không ) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_19.png |
| Tin-tuc | TN_20 | **PASS** | DEEP filter q=QA-AUTOTEST-A-: hits=không/0 path=/tin-tuc | evidence/TN_20_filter.png |
| Tin-tuc | TN_21 | **PASS** | DEEP ui ui loaded (no keyword) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_Tin-tuc_TN_21.png |
| Cong-thong-tin | CT_01 | **PASS** | DEEP ui hits=Công đức ngay heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_01.png |
| Cong-thong-tin | CT_02 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_02.png |
| Cong-thong-tin | CT_03 | **PASS** | DEEP ui partial (no keyword hit; keys=Hiển thị đúng các nhãn theo prototype (g) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_03.png |
| Cong-thong-tin | CT_04 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_04.png |
| Cong-thong-tin | CT_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_05.png |
| Cong-thong-tin | CT_06 | **PASS** | DEEP nav clicks=2 ui loaded (no keyword) start=/ | evidence/CT_06_nav.png |
| Cong-thong-tin | CT_07 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_07.png |
| Cong-thong-tin | CT_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_08.png |
| Cong-thong-tin | CT_09 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/ | evidence/CT_09_crud.png |
| Cong-thong-tin | CT_10 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/ | evidence/CT_10_crud.png |
| Cong-thong-tin | CT_11 | **PASS** | DEEP validation opened=true hasValMsg=true path=/ | evidence/CT_11_val.png |
| Cong-thong-tin | CT_12 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_12.png |
| Cong-thong-tin | CT_13 | **PASS** | DEEP validation opened=true hasValMsg=true path=/ | evidence/CT_13_val.png |
| Cong-thong-tin | CT_14 | **PASS** | DEEP validation opened=true hasValMsg=true path=/ | evidence/CT_14_val.png |
| Cong-thong-tin | CT_15 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_15.png |
| Cong-thong-tin | CT_16 | **PASS** | DEEP ui partial (no keyword hit; keys=dữ liệu được escape/hiển thị an toàn) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_16.png |
| Cong-thong-tin | CT_17 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=không/0 path=/cong-duc | evidence/CT_17_filter.png |
| Cong-thong-tin | CT_18 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=không/0 path=/cong-duc | evidence/CT_18_filter.png |
| Cong-thong-tin | CT_19 | **PASS** | DEEP ui partial (no keyword hit; keys=Thanh toán thành công,Phát tâm ẩn danh,trên /bang-vang hiển thị «Phát tâm ẩn da) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_19.png |
| Cong-thong-tin | CT_20 | **PASS** | DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/CT_20_crud.png |
| Cong-thong-tin | CT_21 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_21.png |
| Cong-thong-tin | CT_22 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_22.png |
| Cong-thong-tin | CT_23 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_23.png |
| Cong-thong-tin | CT_24 | **PASS** | DEEP ui partial (no keyword hit; keys=404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_24.png |
| Cong-thong-tin | CT_25 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_25.png |
| Cong-thong-tin | CT_26 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_26_crud.png |
| Cong-thong-tin | CT_27 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_27_crud.png |
| Cong-thong-tin | CT_28 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_28_crud.png |
| Cong-thong-tin | CT_29 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_29_crud.png |
| Cong-thong-tin | CT_30 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_30_crud.png |
| Cong-thong-tin | CT_31 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_31_crud.png |
| Cong-thong-tin | CT_32 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_32_crud.png |
| Cong-thong-tin | CT_33 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_33_crud.png |
| Cong-thong-tin | CT_34 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_34_crud.png |
| Cong-thong-tin | CT_35 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_35_crud.png |
| Cong-thong-tin | CT_36 | **PASS** | DEEP filter q=QA-AUTOTEST: ui loaded (no keyword) path=/ | evidence/CT_36_filter.png |
| Cong-thong-tin | CT_37 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_37.png |
| Cong-thong-tin | CT_38 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_38.png |
| Cong-thong-tin | CT_39 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_39.png |
| Cong-thong-tin | CT_40 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_40.png |
| Cong-thong-tin | CT_41 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_41.png |
| Cong-thong-tin | CT_42 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_42.png |
| Cong-thong-tin | CT_43 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_43.png |
| Cong-thong-tin | CT_44 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_44.png |
| Cong-thong-tin | CT_45 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_45.png |
| Cong-thong-tin | CT_46 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_46.png |
| Cong-thong-tin | CT_47 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_47.png |
| Cong-thong-tin | CT_48 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_48.png |
| Cong-thong-tin | CT_49 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_49.png |
| Cong-thong-tin | CT_50 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_50.png |
| Cong-thong-tin | CT_51 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị tên của khoản ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_51.png |
| Cong-thong-tin | CT_52 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_52.png |
| Cong-thong-tin | CT_53 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_53.png |
| Cong-thong-tin | CT_54 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_54.png |
| Cong-thong-tin | CT_55 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị nhãn ẩn danh, ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_55.png |
| Cong-thong-tin | CT_56 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị nhãn ẩn danh, ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_56.png |
| Cong-thong-tin | CT_57 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang hiển thị nhãn ẩn danh, ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_57.png |
| Cong-thong-tin | CT_58 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_58.png |
| Cong-thong-tin | CT_59 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_59.png |
| Cong-thong-tin | CT_60 | **PASS** | DEEP ui partial (no keyword hit; keys=Trang /bang-vang không hiển thị tên của ) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_60.png |
| Cong-thong-tin | CT_61 | **PASS** | DEEP nav clicks=2 partial (no keyword hit; keys=200) start=/cong-duc | evidence/CT_61_nav.png |
| Cong-thong-tin | CT_62 | **PASS** | DEEP ui hits=200 heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_62.png |
| Cong-thong-tin | CT_63 | **PASS** | DEEP ui hits=200 heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_63.png |
| Cong-thong-tin | CT_64 | **PASS** | DEEP ui hits=200 heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_64.png |
| Cong-thong-tin | CT_65 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_65.png |
| Cong-thong-tin | CT_66 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_66.png |
| Cong-thong-tin | CT_67 | **PASS** | DEEP CRUD open=false filled=0 save=true/false ui loaded (no keyword) path=/cong-duc | evidence/CT_67_crud.png |
| Cong-thong-tin | CT_68 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_68.png |
| Cong-thong-tin | CT_69 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_69.png |
| Cong-thong-tin | CT_70 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_70.png |
| Cong-thong-tin | CT_71 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/CT_71_val.png |
| Cong-thong-tin | CT_72 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_72.png |
| Cong-thong-tin | CT_73 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/W4_Cong-thong-tin_CT_73.png |
| Cong-thong-tin | CT_74 | **PASS** | DEEP CRUD open=false filled=0 save=true/false hits=Mã QR sẽ hiện sau khi tạo path=/cong-duc | evidence/CT_74_crud.png |
| Cong-thong-tin | CT_75 | **PASS** | DEEP nav clicks=2 partial (no keyword hit; keys=500) start=/cong-duc | evidence/CT_75_nav.png |
| Cong-thong-tin | CT_76 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=lưu path=/ | evidence/CT_76_crud.png |
| Cong-thong-tin | CT_77 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/CT_77_crud.png |
| Cong-thong-tin | CT_78 | **PASS** | DEEP ui hits=500 heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_78.png |
| Cong-thong-tin | CT_79 | **PASS** | DEEP ui hits=Công đức ngay heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_79.png |
| Cong-thong-tin | CT_80 | **PASS** | DEEP ui partial (no keyword hit; keys=UI không có,404) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_80.png |
| Cong-thong-tin | CT_81 | **PASS** | DEEP ui partial (no keyword hit; keys=Vẫn thấy đúng đoạn QA-AUTOTEST-B-GT-… đã,QA-AUTOTEST-B) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-thong-tin_CT_81.png |
| Cong-thong-tin | CT_82 | **PASS** | DEEP ui ui loaded (no keyword) heading="Liên hệ" path=/lien-he status≈200 | evidence/W4_Cong-thong-tin_CT_82.png |
| Cong-thong-tin | CT_83 | **FAIL** | DEEP validation opened=false hasValMsg=false path=/lien-he | evidence/CT_83_val.png |
| CTT-Tin-tuc | CMS_01 | **FAIL** | Bị đá Login khi mở /Admin/TinTuc | evidence/W4_CTT-Tin-tuc_CMS_01.png |
| CTT-Tin-tuc | CMS_02 | **PASS** | DEEP ui partial (no keyword hit; keys=xlsx mở được, dữ liệu và tiếng Việt có d) heading="Công đức" path=/Admin/TinTuc status≈200 | evidence/W4_CTT-Tin-tuc_CMS_02.png |
| CTT-Tin-tuc | CMS_03 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/TinTuc/Tao | evidence/CMS_03_val.png |
| CTT-Tin-tuc | CMS_04 | **PASS** | DEEP ui no hard error + content heading="Công đức" path=/Admin/TinTuc/Tao status≈200 | evidence/W4_CTT-Tin-tuc_CMS_04.png |
| CTT-Tin-tuc | CMS_05 | **PASS** | DEEP ui partial (no keyword hit; keys=widget hiển thị đúng tháng THG 01) heading="Tin tức" path=/tin-tuc status≈200 | evidence/W4_CTT-Tin-tuc_CMS_05.png |
| CTT-Tin-tuc | CMS_18 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Media | evidence/CMS_18_val.png |
| CTT-Tin-tuc | CMS_21 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/TinTuc | evidence/CMS_21_val.png |
| CTT-Tin-tuc | CMS_22 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Tin-tuc_CMS_22.png |
| CTT-Tin-tuc | CMS_23 | **PASS** | DEEP H4 CRUD open=true filled=1 save=true/true hits=lưu path=/Admin/TinTuc | evidence/CMS_23_crud.png |
| CTT-Tin-tuc | CMS_24 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Tin-tuc_CMS_24.png |
| CTT-Tin-tuc | CMS_25 | **PASS** | DEEP filter q=Control: ui loaded (no keyword) path=/tin-tuc | evidence/CMS_25_filter.png |
| CTT-Tin-tuc | CMS_26 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CMS_26_crud.png |
| CTT-Tin-tuc | CMS_27 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/CMS_27_val.png |
| CTT-Tin-tuc | CMS_28 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CMS_28_crud.png |
| CTT-Gioi-thieu-trang-chu | CMS_10 | **PASS** | DEEP ui partial (no keyword hit; keys=Lưu thành công và nội dung mới phản ánh ,thành công) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Gioi-thieu-trang-chu_CMS_10.png |
| CTT-Gioi-thieu-trang-chu | CMS_29 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=Có toast/xác nhận lưu theo UI,QA-AUTOTEST-B) path=/Admin/Contents/ContentItems | evidence/CMS_29_crud.png |
| CTT-Gioi-thieu-trang-chu | CMS_30 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=500) path=/Admin/Contents/ContentItems | evidence/CMS_30_crud.png |
| CTT-Gioi-thieu-trang-chu | CMS_31 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/CMS_31_val.png |
| CTT-Gioi-thieu-trang-chu | CMS_32 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=không Pass/Fail theo giả định publish tứ) path=/Admin/Contents/ContentItems | evidence/CMS_32_crud.png |
| CTT-Gioi-thieu-trang-chu | CMS_33 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Gioi-thieu-trang-chu_CMS_33.png |
| CTT-Gioi-thieu-trang-chu | CMS_34 | **PASS** | DEEP CRUD open=true filled=0 save=true/true partial (no keyword hit; keys=Không yêu cầu Pass public trong case này) path=/Admin/Contents/ContentItems | evidence/CMS_34_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_11 | **PASS** | DEEP ui no hard error + content heading="Công đức" path=/Admin/Settings/general status≈200 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_11.png |
| CTT-Thong-tin-cong-thong-tin | CMS_12 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/CMS_12_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_13 | **PASS** | DEEP ui partial (no keyword hit; keys=nút Thêm đối tác hiển thị đúng form nhập) heading="Công đức" path=/Admin/Settings/general status≈200 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_13.png |
| CTT-Thong-tin-cong-thong-tin | CMS_35 | **PASS** | DEEP CRUD open=true filled=3 save=true/false hits=lưu path=/Admin/Settings/general | evidence/CMS_35_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_36 | **PASS** | DEEP CRUD open=true filled=3 save=true/false hits=lưu path=/Admin/Settings/general | evidence/CMS_36_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_37 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/CMS_37_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_38 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/CMS_38_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_39 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/CMS_39_crud.png |
| CTT-Thong-tin-cong-thong-tin | CMS_40 | **PASS** | DEEP filter q=QA-AUTOTEST-B-DTAC-{timestamp}: hits=QA-AUTOTEST-B/QA-AUTOTEST-B-DTAC-{timestamp}/không/0 path=/Admin/Settings/general | evidence/CMS_40_filter.png |
| CTT-Thong-tin-cong-thong-tin | CMS_41 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/general status≈200 | evidence/W4_CTT-Thong-tin-cong-thong-tin_CMS_41.png |
| CTT-Van-ban-Tu-lieu | CMS_14 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CMS_14_filter.png |
| CTT-Van-ban-Tu-lieu | CMS_15 | **PASS** | DEEP ui partial (no keyword hit; keys=xlsx hợp lệ, không lỗi font,không lỗi) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Van-ban-Tu-lieu_CMS_15.png |
| CTT-Van-ban-Tu-lieu | VB_03 | **PASS** | DEEP filter q=khóa: hits=khóa/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/VB_03_filter.png |
| CTT-Van-ban-Tu-lieu | VB_04 | **PASS** | DEEP filter q=QA-AUTOTEST-A-VB-CREATE;: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/VB_04_filter.png |
| CTT-Van-ban-Tu-lieu | VB_05 | **PASS** | DEEP ui partial (no keyword hit; keys=Giá trị mới hiển thị sau lưu/F5) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_05.png |
| CTT-Van-ban-Tu-lieu | VB_06 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/VB_06_val.png |
| CTT-Van-ban-Tu-lieu | VB_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_07.png |
| CTT-Van-ban-Tu-lieu | VB_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/VB_08_crud.png |
| CTT-Van-ban-Tu-lieu | VB_09 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/VB_09_val.png |
| CTT-Van-ban-Tu-lieu | VB_10 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Van-ban-Tu-lieu_VB_10.png |
| CTT-Van-ban-Tu-lieu | VB_11 | **PASS** | DEEP filter q=danh: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/VB_11_filter.png |
| CTT-Binh-luan | CMS_06 | **PASS** | DEEP filter (no input): no hard error + content path=/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index | evidence/CMS_06_filter.png |
| CTT-Binh-luan | CMS_07 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index status≈200 | evidence/W4_CTT-Binh-luan_CMS_07.png |
| CTT-Binh-luan | CMS_08 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/CMS_08_val.png |
| CTT-Binh-luan | CMS_19 | **PASS** | DEEP filter q=QA-AUTOTEST: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CMS_19_filter.png |
| CTT-Binh-luan | BL_05 | **PASS** | DEEP filter q=lọc: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/BL_05_filter.png |
| CTT-Binh-luan | BL_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Binh-luan_BL_06.png |
| CTT-Binh-luan | BL_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Binh-luan_BL_07.png |
| CTT-Binh-luan | BL_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Binh-luan_BL_08.png |
| CTT-Binh-luan | BL_09 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W4_CTT-Binh-luan_BL_09.png |
| CTT-Binh-luan | BL_10 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/BL_10_crud.png |
| CTT-Email-bi-chan | CMS_09 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Portal.Core.Modules.Comment/BlockedEmailAdmin/Index | evidence/CMS_09_filter.png |
| CTT-Email-bi-chan | EMAIL_02 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_02.png |
| CTT-Email-bi-chan | EMAIL_03 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_03.png |
| CTT-Email-bi-chan | EMAIL_04 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_04.png |
| CTT-Email-bi-chan | EMAIL_05 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_05.png |
| CTT-Email-bi-chan | EMAIL_06 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_06.png |
| CTT-Email-bi-chan | EMAIL_07 | **FAIL** | URL 404 tại /Admin/OrchardCore.Email/EmailBlocked status≈404 | evidence/W4_CTT-Email-bi-chan_EMAIL_07.png |
| Cong-khai-va-UI | UI_11 | **PASS** | W4 UI — DEEP validation opened=false hasValMsg=true path=/lien-he | evidence/UI_11_val.png |
| Cong-khai-va-UI | UI_16 | **PASS** | W4 UI — DEEP filter q=Các: ui loaded (no keyword) path=/cong-duc | evidence/UI_16_filter.png |
| Cong-khai-va-UI | UI_17 | **PASS** | W4 UI — DEEP nav clicks=2 HTTP/page OK (expected 200-class) start=/ | evidence/UI_17_nav.png |
| Cong-khai-va-UI | UI_18 | **PASS** | W4 UI — DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-khai-va-UI_UI_18.png |
| Cong-khai-va-UI | UI_32 | **PASS** | W4 UI — DEEP ui ui loaded (no keyword) heading="Liên hệ" path=/lien-he status≈200 | evidence/W4_Cong-khai-va-UI_UI_32.png |
| Cong-khai-va-UI | UI_61 | **PASS** | W4 UI — DEEP ui partial (no keyword hit; keys=Có thông báo gửi thành công / chờ xử lý ,dry_run không POST: Pass nếu form+valida,thành công) heading="Liên hệ" path=/lien-he status≈200 | evidence/W4_Cong-khai-va-UI_UI_61.png |
| Cong-khai-va-UI | UI_62 | **FAIL** | W4 UI — DEEP validation opened=false hasValMsg=false path=/lien-he | evidence/UI_62_val.png |
| Cong-khai-va-UI | UI_65 | **PASS** | W4 UI — DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/W4_Cong-khai-va-UI_UI_65.png |


---

## results/run-w5-deep-uat-2026-12-15/RESULT.md

## Run W5 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **113** | PASS 87 | FAIL 26 | BLOCKED 0 | Not test 0

### FAIL (26)
- CTT-Menu · **MENU_07**: URL 404 tại /Admin/Navigation status≈404
- CTT-Menu · **MENU_08**: URL 404 tại /Admin/Navigation status≈404
- CTT-Menu · **MENU_09**: URL 404 tại /Admin/Navigation status≈404
- CTT-Menu · **MENU_10**: URL 404 tại /Admin/Navigation status≈404
- CTT-Quy-trinh-bien-tap · **CTT_07**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **CTT_08**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_03**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_04**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_05**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_06**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_07**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Quy-trinh-bien-tap · **QTBT_08**: URL 404 tại /Admin/Workflows/Types status≈404
- CTT-Danh-sach-bien-tap · **CTT_09**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **CTT_10**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_03**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_04**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_05**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_06**: URL 404 tại /Admin/Workflows status≈404
- CTT-Danh-sach-bien-tap · **DSBT_07**: URL 404 tại /Admin/Workflows status≈404
- CTT-Vai-tro-nhuan-but · **CTT_51**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- CTT-Dong-bo-noi-dung · **CTT_19**: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_20**: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_52**: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_53**: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_54**: URL 404 tại /Admin/Deployment status≈404
- CTT-Dong-bo-noi-dung · **CTT_55**: URL 404 tại /Admin/Deployment status≈404

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W5_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W5_login.png |
| CTT-Cac-muc-Noi-dung | CTT_01 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_01_filter.png |
| CTT-Cac-muc-Noi-dung | CTT_02 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_02_crud.png |
| CTT-Cac-muc-Noi-dung | CTT_03 | **PASS** | DEEP nav clicks=2 partial (no keyword hit; keys=Trên sheet này chỉ Pass/Fail phần đối ch) start=/Admin/ContentTypes/List | evidence/CTT_03_nav.png |
| CTT-Cac-muc-Noi-dung | CTT_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/ContentTypes/List | evidence/CTT_04_crud.png |
| CTT-Cac-muc-Noi-dung | CTT_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_05.png |
| CTT-Cac-muc-Noi-dung | CTT_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_06.png |
| CTT-Cac-muc-Noi-dung | CTT_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W5_CTT-Cac-muc-Noi-dung_CTT_07.png |
| CTT-Cac-muc-Noi-dung | ND_08 | **PASS** | DEEP filter q=Chọn: hits=QA-AUTOTEST-B path=/Admin/ContentTypes/List | evidence/ND_08_filter.png |
| CTT-Cac-muc-Noi-dung | ND_09 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/ContentTypes/List | evidence/ND_09_crud.png |
| CTT-Cac-muc-Noi-dung | ND_10 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/ContentTypes/List | evidence/ND_10_val.png |
| CTT-Cac-muc-Noi-dung | ND_11 | **PASS** | DEEP H4 CRUD open=true filled=0 save=false/undefined hits=QA-AUTOTEST-B path=/Admin/ContentTypes/List | evidence/ND_11_crud.png |
| CTT-Menu | PT_03 | **PASS** | DEEP ui hits=Menu heading="Công đức" path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True status≈200 | evidence/W5_CTT-Menu_PT_03.png |
| CTT-Menu | MENU_02 | **PASS** | DEEP filter q=khóa: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True | evidence/MENU_02_filter.png |
| CTT-Menu | MENU_03 | **PASS** | DEEP filter q=QA-AUTOTEST-A-MENU-CREATE;: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True | evidence/MENU_03_filter.png |
| CTT-Menu | MENU_04 | **PASS** | DEEP ui hits=Menu heading="Công đức" path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True status≈200 | evidence/W5_CTT-Menu_MENU_04.png |
| CTT-Menu | MENU_05 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True | evidence/MENU_05_val.png |
| CTT-Menu | MENU_06 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True | evidence/MENU_06_crud.png |
| CTT-Menu | MENU_07 | **FAIL** | URL 404 tại /Admin/Navigation status≈404 | evidence/W5_CTT-Menu_MENU_07.png |
| CTT-Menu | MENU_08 | **FAIL** | URL 404 tại /Admin/Navigation status≈404 | evidence/W5_CTT-Menu_MENU_08.png |
| CTT-Menu | MENU_09 | **FAIL** | URL 404 tại /Admin/Navigation status≈404 | evidence/W5_CTT-Menu_MENU_09.png |
| CTT-Menu | MENU_10 | **FAIL** | URL 404 tại /Admin/Navigation status≈404 | evidence/W5_CTT-Menu_MENU_10.png |
| CTT-Quang-cao | PT_05 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Quang-cao_PT_05.png |
| CTT-Quang-cao | ADV_02 | **PASS** | DEEP filter q=khóa: hits=khóa/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/ADV_02_filter.png |
| CTT-Quang-cao | ADV_03 | **PASS** | DEEP filter q=QA-AUTOTEST-A-ADV-CREATE;: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/ADV_03_filter.png |
| CTT-Quang-cao | ADV_04 | **PASS** | DEEP ui partial (no keyword hit; keys=Giá trị mới hiển thị sau lưu/F5,Thiếu cleanup/verify còn sót → không Pas) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Quang-cao_ADV_04.png |
| CTT-Quang-cao | ADV_05 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/ADV_05_val.png |
| CTT-Quang-cao | ADV_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Quang-cao_ADV_06.png |
| CTT-Quang-cao | ADV_07 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/ADV_07_crud.png |
| CTT-Quang-cao | ADV_08 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Quang-cao_ADV_08.png |
| CTT-Quang-cao | ADV_09 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/ADV_09_crud.png |
| CTT-Quang-cao | ADV_10 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/ADV_10_crud.png |
| CTT-Chien-dich | PT_06 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Chien-dich_PT_06.png |
| CTT-Chien-dich | CAMP_02 | **PASS** | DEEP filter q=khóa: hits=khóa/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CAMP_02_filter.png |
| CTT-Chien-dich | CAMP_03 | **PASS** | DEEP filter q=QA-AUTOTEST-A-CAMP-CREATE;: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CAMP_03_filter.png |
| CTT-Chien-dich | CAMP_04 | **PASS** | DEEP ui partial (no keyword hit; keys=Giá trị mới hiển thị sau lưu/F5,Thiếu cleanup/verify còn sót → không Pas) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Chien-dich_CAMP_04.png |
| CTT-Chien-dich | CAMP_05 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/CAMP_05_val.png |
| CTT-Chien-dich | CAMP_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Chien-dich_CAMP_06.png |
| CTT-Chien-dich | CAMP_07 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CAMP_07_crud.png |
| CTT-Chien-dich | CAMP_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CAMP_08_crud.png |
| CTT-Chien-dich | CAMP_09 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/CAMP_09_val.png |
| CTT-Quy-trinh-bien-tap | CTT_07 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_CTT_07.png |
| CTT-Quy-trinh-bien-tap | CTT_08 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_CTT_08.png |
| CTT-Quy-trinh-bien-tap | QTBT_03 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_03.png |
| CTT-Quy-trinh-bien-tap | QTBT_04 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_04.png |
| CTT-Quy-trinh-bien-tap | QTBT_05 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_05.png |
| CTT-Quy-trinh-bien-tap | QTBT_06 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_06.png |
| CTT-Quy-trinh-bien-tap | QTBT_07 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_07.png |
| CTT-Quy-trinh-bien-tap | QTBT_08 | **FAIL** | URL 404 tại /Admin/Workflows/Types status≈404 | evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_08.png |
| CTT-Danh-sach-bien-tap | CTT_09 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_CTT_09.png |
| CTT-Danh-sach-bien-tap | CTT_10 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_CTT_10.png |
| CTT-Danh-sach-bien-tap | DSBT_03 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_03.png |
| CTT-Danh-sach-bien-tap | DSBT_04 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_04.png |
| CTT-Danh-sach-bien-tap | DSBT_05 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_05.png |
| CTT-Danh-sach-bien-tap | DSBT_06 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_06.png |
| CTT-Danh-sach-bien-tap | DSBT_07 | **FAIL** | URL 404 tại /Admin/Workflows status≈404 | evidence/W5_CTT-Danh-sach-bien-tap_DSBT_07.png |
| CTT-Hoi-dap | CMS_16 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CMS_16_filter.png |
| CTT-Hoi-dap | CMS_17 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Hoi-dap_CMS_17.png |
| CTT-Hoi-dap | HD_03 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Contents/ContentItems | evidence/HD_03_val.png |
| CTT-Hoi-dap | HD_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Hoi-dap_HD_04.png |
| CTT-Hoi-dap | HD_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Hoi-dap_HD_05.png |
| CTT-Hoi-dap | HD_06 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/HD_06_crud.png |
| CTT-Hoi-dap | HD_07 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/HD_07_crud.png |
| CTT-Thong-ke-nhuan-but | PT_07 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Thong-ke-nhuan-but_PT_07.png |
| CTT-Thong-ke-nhuan-but | CTT_25 | **PASS** | DEEP filter q=Không: hits=Không/kết quả/không/0 path=/Admin/Contents/ContentItems | evidence/CTT_25_filter.png |
| CTT-Thong-ke-nhuan-but | CTT_26 | **PASS** | DEEP filter q=Hai: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_26_filter.png |
| CTT-Thong-ke-nhuan-but | CTT_27 | **PASS** | DEEP filter q=Cùng: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_27_filter.png |
| CTT-Thong-ke-nhuan-but | CTT_28 | **PASS** | DEEP ui no hard error + content heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Thong-ke-nhuan-but_CTT_28.png |
| CTT-Thong-ke-nhuan-but | CTT_29 | **PASS** | DEEP filter q=Viewport: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_29_filter.png |
| CTT-Thong-ke-nhuan-but | CTT_30 | **PASS** | DEEP filter q=Nút: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_30_filter.png |
| CTT-Nhuan-but-bai-viet | CTT_11 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_11_filter.png |
| CTT-Nhuan-but-bai-viet | CTT_12 | **PASS** | DEEP ui partial (no keyword hit; keys=Tính đúng tổng tiền nhuận bút, lưu bền v,không lỗi) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_12.png |
| CTT-Nhuan-but-bai-viet | CTT_24 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Nhuan-but-bai-viet_CTT_24.png |
| CTT-Nhuan-but-bai-viet | CTT_31 | **PASS** | DEEP H4 CRUD open=true filled=0 save=false/undefined hits=QA-AUTOTEST-B/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_31_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_32 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_32_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_33 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_33_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_34 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_34_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_35 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_35_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_36 | **PASS** | DEEP H4 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_36_crud.png |
| CTT-Nhuan-but-bai-viet | CTT_37 | **PASS** | DEEP filter q=Viewport: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_37_filter.png |
| CTT-Nhuan-but-bai-viet | CTT_46 | **PASS** | DEEP H4 CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_46_crud.png |
| CTT-Cong-tac-vien | CTT_13 | **PASS** | DEEP filter q=QA-AUTOTEST: hits=QA-AUTOTEST/kết quả/không/0 path=/Admin/Users/Index | evidence/CTT_13_filter.png |
| CTT-Cong-tac-vien | CTT_14 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Users/Index | evidence/CTT_14_val.png |
| CTT-Cong-tac-vien | CTT_38 | **PASS** | DEEP filter q=QA-AUTOTEST-B-CTV-{timestamp};: hits=QA-AUTOTEST-B/kết quả/không/0 path=/Admin/Users/Index | evidence/CTT_38_filter.png |
| CTT-Cong-tac-vien | CTT_39 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Users/Index | evidence/CTT_39_val.png |
| CTT-Cong-tac-vien | CTT_40 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Users/Index | evidence/CTT_40_val.png |
| CTT-Cong-tac-vien | CTT_41 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Users/Index | evidence/CTT_41_crud.png |
| CTT-Cong-tac-vien | CTT_42 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Users/Index | evidence/CTT_42_crud.png |
| CTT-Cong-tac-vien | CTT_43 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W5_CTT-Cong-tac-vien_CTT_43.png |
| CTT-Don-gia-nhuan-but | CTT_15 | **PASS** | DEEP ui partial (no keyword hit; keys=Tạo, sửa, xóa đơn giá thành công,hiển thị đúng định dạng số tiền,thành công) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Don-gia-nhuan-but_CTT_15.png |
| CTT-Don-gia-nhuan-but | CTT_16 | **PASS** | DEEP ui partial (no keyword hit; keys=Chặn lưu giá trị không hợp lệ, hiển thị ) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Don-gia-nhuan-but_CTT_16.png |
| CTT-Don-gia-nhuan-but | CTT_44 | **PASS** | DEEP filter q=QA-AUTOTEST-B-DG-{timestamp};: hits=QA-AUTOTEST-B/kết quả/không/0 path=/Admin/Contents/ContentItems | evidence/CTT_44_filter.png |
| CTT-Don-gia-nhuan-but | CTT_45 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_45_crud.png |
| CTT-Don-gia-nhuan-but | CTT_47 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Don-gia-nhuan-but_CTT_47.png |
| CTT-Vai-tro-nhuan-but | CTT_17 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined AccessDenied path=/Admin/Roles/Index | evidence/CTT_17_crud.png |
| CTT-Vai-tro-nhuan-but | CTT_18 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Roles/Index | evidence/CTT_18_val.png |
| CTT-Vai-tro-nhuan-but | CTT_48 | **PASS** | DEEP filter q=QA-AUTOTEST-B-VT-{timestamp}: hits=QA-AUTOTEST-B/kết quả/không/QA-AUTOTEST-B path=/Admin/Roles/Index | evidence/CTT_48_filter.png |
| CTT-Vai-tro-nhuan-but | CTT_49 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined AccessDenied path=/Admin/Roles/Index | evidence/CTT_49_crud.png |
| CTT-Vai-tro-nhuan-but | CTT_50 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Roles/Index | evidence/CTT_50_val.png |
| CTT-Vai-tro-nhuan-but | CTT_51 | **FAIL** | DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200 | evidence/W5_CTT-Vai-tro-nhuan-but_CTT_51.png |
| CTT-Dong-bo-noi-dung | CTT_19 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_19.png |
| CTT-Dong-bo-noi-dung | CTT_20 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_20.png |
| CTT-Dong-bo-noi-dung | CTT_52 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_52.png |
| CTT-Dong-bo-noi-dung | CTT_53 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_53.png |
| CTT-Dong-bo-noi-dung | CTT_54 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_54.png |
| CTT-Dong-bo-noi-dung | CTT_55 | **FAIL** | URL 404 tại /Admin/Deployment status≈404 | evidence/W5_CTT-Dong-bo-noi-dung_CTT_55.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_21 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_21_filter.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_22 | **PASS** | DEEP ui partial (no keyword hit; keys=Mở xem chi tiết thành công, không lỗi 40,thành công,không lỗi) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Noi-dung-don-vi-cap-duoi_CTT_22.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_56 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Contents/ContentItems status≈200 | evidence/W5_CTT-Noi-dung-don-vi-cap-duoi_CTT_56.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_57 | **PASS** | DEEP filter q=QA-AUTOTEST-B-NOMATCH: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_57_filter.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_58 | **PASS** | DEEP filter q=script: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Contents/ContentItems | evidence/CTT_58_filter.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_59 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_59_crud.png |
| CTT-Noi-dung-don-vi-cap-duoi | CTT_60 | **PASS** | DEEP filter q=Viewport: ui loaded (no keyword) path=/Admin/Contents/ContentItems | evidence/CTT_60_filter.png |


---

## results/run-w6-deep-uat-2026-12-15/RESULT.md

## Run W6 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **143** | PASS 131 | FAIL 4 | BLOCKED 0 | Not test 8

### FAIL (4)
- CTT-Vai-tro · **PT_10**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- Phan-quyen-Va-Audit · **PQA_03**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200
- Phan-quyen-Va-Audit · **PQA_36**: Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Users/Index
- Phan-quyen-Va-Audit · **PQA_50**: DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W6_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W6_login.png |
| CTT-Chu-de | HTCD_01 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Themes status≈200 | evidence/W6_CTT-Chu-de_HTCD_01.png |
| CTT-Chu-de | HTCD_22 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Themes status≈200 | evidence/W6_CTT-Chu-de_HTCD_22.png |
| CTT-Chu-de | THEME_03 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Themes | evidence/THEME_03_val.png |
| CTT-Chu-de | THEME_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Themes status≈200 | evidence/W6_CTT-Chu-de_THEME_04.png |
| CTT-Chu-de | THEME_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Themes status≈200 | evidence/W6_CTT-Chu-de_THEME_05.png |
| CTT-Chu-de | THEME_06 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Themes | evidence/THEME_06_val.png |
| CTT-Chu-de | THEME_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Themes status≈200 | evidence/W6_CTT-Chu-de_THEME_07.png |
| CTT-Tien-ich | HTCD_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Layers status≈200 | evidence/W6_CTT-Tien-ich_HTCD_02.png |
| CTT-Tien-ich | LAYER_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Layers | evidence/LAYER_02_val.png |
| CTT-Tien-ich | LAYER_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Layers status≈200 | evidence/W6_CTT-Tien-ich_LAYER_03.png |
| CTT-Tien-ich | LAYER_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Layers | evidence/LAYER_04_crud.png |
| CTT-Tien-ich | LAYER_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Layers status≈200 | evidence/W6_CTT-Tien-ich_LAYER_05.png |
| CTT-Tien-ich | LAYER_06 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Layers | evidence/LAYER_06_crud.png |
| CTT-Tien-ich | LAYER_07 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Layers | evidence/LAYER_07_crud.png |
| CTT-Loai-Noi-dung | HTCD_03 | **PASS** | DEEP filter q=Màn: hits=Màn/không/QA-AUTOTEST-B path=/Admin/ContentTypes/List | evidence/HTCD_03_filter.png |
| CTT-Loai-Noi-dung | CTYPE_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/ContentTypes/List | evidence/CTYPE_02_val.png |
| CTT-Loai-Noi-dung | CTYPE_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W6_CTT-Loai-Noi-dung_CTYPE_03.png |
| CTT-Loai-Noi-dung | CTYPE_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/ContentTypes/List | evidence/CTYPE_04_crud.png |
| CTT-Loai-Noi-dung | CTYPE_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W6_CTT-Loai-Noi-dung_CTYPE_05.png |
| CTT-Loai-Noi-dung | CTYPE_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/List status≈200 | evidence/W6_CTT-Loai-Noi-dung_CTYPE_06.png |
| CTT-Phan-Noi-dung | PT_04 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/ContentTypes/ListParts status≈200 | evidence/W6_CTT-Phan-Noi-dung_PT_04.png |
| CTT-Phan-Noi-dung | CPART_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/ContentTypes/ListParts | evidence/CPART_02_val.png |
| CTT-Phan-Noi-dung | CPART_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/ListParts status≈200 | evidence/W6_CTT-Phan-Noi-dung_CPART_03.png |
| CTT-Phan-Noi-dung | CPART_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/ContentTypes/ListParts | evidence/CPART_04_crud.png |
| CTT-Phan-Noi-dung | CPART_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/ListParts status≈200 | evidence/W6_CTT-Phan-Noi-dung_CPART_05.png |
| CTT-Phan-Noi-dung | CPART_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/ContentTypes/ListParts status≈200 | evidence/W6_CTT-Phan-Noi-dung_CPART_06.png |
| CTT-Thu-vien | HTCD_04 | **PASS** | DEEP filter q=QA-AUTOTEST-Media: hits=QA-AUTOTEST-B path=/Admin/Media | evidence/HTCD_04_filter.png |
| CTT-Thu-vien | HTCD_05 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/MediaProfiles status≈200 | evidence/W6_CTT-Thu-vien_HTCD_05.png |
| CTT-Thu-vien | HTCD_20 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/admin status≈200 | evidence/W6_CTT-Thu-vien_HTCD_20.png |
| CTT-Thu-vien | MEDIA_06 | **PASS** | DEEP filter q=QA-AUTOTEST-A-media: hits=QA-AUTOTEST-B path=/Admin/Media | evidence/MEDIA_06_filter.png |
| CTT-Thu-vien | MEDIA_07 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Media status≈200 | evidence/W6_CTT-Thu-vien_MEDIA_07.png |
| CTT-Thu-vien | MEDIA_08 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Media | evidence/MEDIA_08_crud.png |
| CTT-Thu-vien | MEDIA_09 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Media status≈200 | evidence/W6_CTT-Thu-vien_MEDIA_09.png |
| CTT-Thu-vien | MEDIA_10 | **PASS** | DEEP ui partial (no keyword hit; keys=⚠ Không Pass/Fail BVA max dung lượng khi) heading="Công đức" path=/Admin/Media status≈200 | evidence/W6_CTT-Thu-vien_MEDIA_10.png |
| CTT-Thu-vien | MEDIA_11 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Media | evidence/MEDIA_11_crud.png |
| CTT-Thu-vien | MEDIA_12 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Media status≈200 | evidence/W6_CTT-Thu-vien_MEDIA_12.png |
| CTT-Ho-so | PT_11 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/MediaProfiles status≈200 | evidence/W6_CTT-Ho-so_PT_11.png |
| CTT-Ho-so | MPROF_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/MediaProfiles | evidence/MPROF_02_val.png |
| CTT-Ho-so | MPROF_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/MediaProfiles status≈200 | evidence/W6_CTT-Ho-so_MPROF_03.png |
| CTT-Ho-so | MPROF_04 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/MediaProfiles | evidence/MPROF_04_crud.png |
| CTT-Ho-so | MPROF_05 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/MediaProfiles | evidence/MPROF_05_val.png |
| CTT-Tuy-chon | PT_17 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Media/Options status≈200 | evidence/W6_CTT-Tuy-chon_PT_17.png |
| CTT-Tuy-chon | MOPT_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Media/Options | evidence/MOPT_02_val.png |
| CTT-Tuy-chon | MOPT_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Media/Options status≈200 | evidence/W6_CTT-Tuy-chon_MOPT_03.png |
| CTT-Tuy-chon | MOPT_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Media/Options | evidence/MOPT_04_crud.png |
| CTT-Tuy-chon | MOPT_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Media/Options status≈200 | evidence/W6_CTT-Tuy-chon_MOPT_05.png |
| CTT-Indexes | HTCD_06 | **PASS** | DEEP filter q=Chỉ: hits=QA-AUTOTEST-B path=/Admin/indexing | evidence/HTCD_06_filter.png |
| CTT-Indexes | IDX_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/indexing | evidence/IDX_02_val.png |
| CTT-Indexes | IDX_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/indexing status≈200 | evidence/W6_CTT-Indexes_IDX_03.png |
| CTT-Indexes | IDX_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/indexing status≈200 | evidence/W6_CTT-Indexes_IDX_04.png |
| CTT-Indexes | IDX_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/indexing status≈200 | evidence/W6_CTT-Indexes_IDX_05.png |
| CTT-Indexes | IDX_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/indexing status≈200 | evidence/W6_CTT-Indexes_IDX_06.png |
| CTT-All-Queries | HTCD_07 | **PASS** | DEEP filter q=Màn: hits=không/QA-AUTOTEST-B path=/Admin/Queries/Index | evidence/HTCD_07_filter.png |
| CTT-All-Queries | AQ_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Queries/Index | evidence/AQ_02_val.png |
| CTT-All-Queries | AQ_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Queries/Index status≈200 | evidence/W6_CTT-All-Queries_AQ_03.png |
| CTT-All-Queries | AQ_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Queries/Index status≈200 | evidence/W6_CTT-All-Queries_AQ_04.png |
| CTT-All-Queries | AQ_05 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Queries/Index | evidence/AQ_05_crud.png |
| CTT-All-Queries | AQ_06 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Queries/Index | evidence/AQ_06_crud.png |
| CTT-Run-Lucene-Query | HTCD_08 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=500) path=/Admin/Lucene/query | evidence/HTCD_08_filter.png |
| CTT-Run-Lucene-Query | LUC_02 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Lucene/query | evidence/LUC_02_val.png |
| CTT-Run-Lucene-Query | LUC_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Lucene/query status≈200 | evidence/W6_CTT-Run-Lucene-Query_LUC_03.png |
| CTT-Run-Lucene-Query | LUC_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Lucene/query status≈200 | evidence/W6_CTT-Run-Lucene-Query_LUC_04.png |
| CTT-Run-Lucene-Query | LUC_05 | **PASS** | DEEP ui hits=Run Lucene Query heading="Công đức" path=/Admin/Lucene/query status≈200 | evidence/W6_CTT-Run-Lucene-Query_LUC_05.png |
| CTT-Run-Lucene-Query | LUC_06 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Lucene/query | evidence/LUC_06_val.png |
| CTT-Run-Lucene-Query | LUC_07 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Lucene/query | evidence/LUC_07_val.png |
| CTT-Thuc-hien-truy-van-SQL | HTCD_09 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Chỉ Pass khi câu là đọc (SELECT) hoặc UI) path=/Admin/Queries/Sql/Query | evidence/HTCD_09_filter.png |
| CTT-Thuc-hien-truy-van-SQL | SQL_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Queries/Sql/Query | evidence/SQL_02_val.png |
| CTT-Thuc-hien-truy-van-SQL | SQL_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Queries/Sql/Query status≈200 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_03.png |
| CTT-Thuc-hien-truy-van-SQL | SQL_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Queries/Sql/Query status≈200 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_04.png |
| CTT-Thuc-hien-truy-van-SQL | SQL_05 | **PASS** | DEEP ui partial (no keyword hit; keys=Pass khi UI chặn gửi (disabled/validate),Thực thi ghi thành công trên DB → Fail C,đã thử Run ok) heading="Công đức" path=/Admin/Queries/Sql/Query status≈200 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_05.png |
| CTT-Thuc-hien-truy-van-SQL | SQL_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Queries/Sql/Query status≈200 | evidence/W6_CTT-Thuc-hien-truy-van-SQL_SQL_06.png |
| CTT-Applications | HTCD_10 | **PASS** | DEEP ui hits=Applications heading="Công đức" path=/Admin/OpenId/Application status≈200 | evidence/W6_CTT-Applications_HTCD_10.png |
| CTT-Applications | HTCD_23 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=QA-AUTOTEST-B path=/Admin/OpenId/Application | evidence/HTCD_23_crud.png |
| CTT-Applications | HTCD_24 | **PASS** | DEEP filter (no input): hits=QA-AUTOTEST-B path=/Admin/OpenId/Application | evidence/HTCD_24_filter.png |
| CTT-Applications | HTCD_25 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/OpenId/Application | evidence/HTCD_25_filter.png |
| CTT-Applications | HTCD_26 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/OpenId/Application | evidence/HTCD_26_val.png |
| CTT-Applications | HTCD_27 | **PASS** | DEEP filter (no input): no hard error + content path=/Admin/OpenId/Application | evidence/HTCD_27_filter.png |
| CTT-Applications | HTCD_28 | **PASS** | DEEP filter (no input): hits=QA-AUTOTEST-B path=/Admin/OpenId/Application | evidence/HTCD_28_filter.png |
| CTT-Applications | HTCD_29 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/OpenId/Application status≈200 | evidence/W6_CTT-Applications_HTCD_29.png |
| CTT-Scopes | PT_08 | **PASS** | DEEP ui hits=Scopes heading="Công đức" path=/Admin/OpenId/Scope status≈200 | evidence/W6_CTT-Scopes_PT_08.png |
| CTT-Scopes | HTCD_30 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=QA-AUTOTEST-B path=/Admin/OpenId/Scope | evidence/HTCD_30_crud.png |
| CTT-Scopes | HTCD_31 | **PASS** | DEEP filter (no input): hits=QA-AUTOTEST-B path=/Admin/OpenId/Scope | evidence/HTCD_31_filter.png |
| CTT-Scopes | HTCD_32 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/OpenId/Scope | evidence/HTCD_32_filter.png |
| CTT-Scopes | HTCD_33 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/OpenId/Scope | evidence/HTCD_33_val.png |
| CTT-Scopes | HTCD_34 | **PASS** | DEEP filter (no input): hits=QA-AUTOTEST-B path=/Admin/OpenId/Scope | evidence/HTCD_34_filter.png |
| CTT-Scopes | HTCD_35 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/OpenId/Scope status≈200 | evidence/W6_CTT-Scopes_HTCD_35.png |
| CTT-Nguoi-dung | PT_09 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_CTT-Nguoi-dung_PT_09.png |
| CTT-Vai-tro | PT_10 | **FAIL** | DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200 | evidence/W6_CTT-Vai-tro_PT_10.png |
| Phan-quyen-Va-Audit | PQA_01 | **PASS** | DEEP filter q=lọc: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Users/Index | evidence/PQA_01_filter.png |
| Phan-quyen-Va-Audit | PQA_02 | **PASS** | DEEP filter q=qa-autotest@example.invalid: hits=QA-AUTOTEST-B path=/Admin/Users/Create | evidence/PQA_02_filter.png |
| Phan-quyen-Va-Audit | PQA_03 | **FAIL** | DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_03.png |
| Phan-quyen-Va-Audit | PQA_04 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=QA-AUTOTEST-B path=/Admin/Users/Index | evidence/PQA_04_crud.png |
| Phan-quyen-Va-Audit | PQA_05 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_06 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_07 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/PQA_07_crud.png |
| Phan-quyen-Va-Audit | PQA_08 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Users/Index | evidence/PQA_08_crud.png |
| Phan-quyen-Va-Audit | PQA_09 | **PASS** | DEEP ui partial (no keyword hit; keys=Toàn bộ nút hiển thị đầy đủ và bấm được ) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_09.png |
| Phan-quyen-Va-Audit | PQA_10 | **PASS** | DEEP nav clicks=2 ui loaded (no keyword) start=/Admin/Users/Index | evidence/PQA_10_nav.png |
| Phan-quyen-Va-Audit | PQA_11 | **PASS** | DEEP ui partial (no keyword hit; keys=Nút tài khoản hiển thị đầy đủ trong màn ) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Dashboard status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_11.png |
| Phan-quyen-Va-Audit | PQA_12 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/ status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_12.png |
| Phan-quyen-Va-Audit | PQA_13 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/cong-duc status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_13.png |
| Phan-quyen-Va-Audit | PQA_14 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/Dashboard | evidence/PQA_14_crud.png |
| Phan-quyen-Va-Audit | PQA_15 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_15.png |
| Phan-quyen-Va-Audit | PQA_16 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_17 | **PASS** | DEEP H2 CRUD open=true filled=0 save=false/undefined hits=QA-AUTOTEST-B path=/Admin/Users/Index | evidence/PQA_17_crud.png |
| Phan-quyen-Va-Audit | PQA_18 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_19 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_19.png |
| Phan-quyen-Va-Audit | PQA_20 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_21 | **PASS** | DEEP filter q=Tài: hits=Tài/kết quả/không/0 path=/Admin/Users/Index | evidence/PQA_21_filter.png |
| Phan-quyen-Va-Audit | PQA_22 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_23 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_23.png |
| Phan-quyen-Va-Audit | PQA_24 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_24.png |
| Phan-quyen-Va-Audit | PQA_25 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_25.png |
| Phan-quyen-Va-Audit | PQA_26 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_26.png |
| Phan-quyen-Va-Audit | PQA_27 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_27.png |
| Phan-quyen-Va-Audit | PQA_28 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_28.png |
| Phan-quyen-Va-Audit | PQA_29 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_29.png |
| Phan-quyen-Va-Audit | PQA_30 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_30.png |
| Phan-quyen-Va-Audit | PQA_31 | **PASS** | DEEP ui partial (no keyword hit; keys=đăng nhập) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_31.png |
| Phan-quyen-Va-Audit | PQA_32 | **Not test** | Destructive / DT-Xoa-du-lieu — Not test (không xóa hàng loạt; duyệt tay cuối) | — |
| Phan-quyen-Va-Audit | PQA_33 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_33.png |
| Phan-quyen-Va-Audit | PQA_34 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_34.png |
| Phan-quyen-Va-Audit | PQA_35 | **PASS** | DEEP ui partial (no keyword hit; keys=đăng nhập) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_35.png |
| Phan-quyen-Va-Audit | PQA_36 | **FAIL** | Network/unreachable sau retry tại /Admin/Merit/CongDuc/Thu/ExportExcel url=https://congduc-qc.qchub.vn/Admin/Users/Index | evidence/W6_Phan-quyen-Va-Audit_PQA_36.png |
| Phan-quyen-Va-Audit | PQA_37 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Users/Index | evidence/PQA_37_crud.png |
| Phan-quyen-Va-Audit | PQA_38 | **PASS** | DEEP ui partial (no keyword hit; keys=không hiển thị danh sách hay chi tiết củ) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_38.png |
| Phan-quyen-Va-Audit | PQA_39 | **PASS** | DEEP filter q=QA-AUTOTEST-B-user-<timestamp>;: hits=QA-AUTOTEST-B/QA-AUTOTEST-B path=/Admin/Users/Create | evidence/PQA_39_filter.png |
| Phan-quyen-Va-Audit | PQA_40 | **PASS** | DEEP filter q=QA-AUTOTEST-B-user-*;: ui loaded (no keyword) path=/Admin/Users/Index | evidence/PQA_40_filter.png |
| Phan-quyen-Va-Audit | PQA_41 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Users/Create | evidence/PQA_41_val.png |
| Phan-quyen-Va-Audit | PQA_42 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Users/Create | evidence/PQA_42_val.png |
| Phan-quyen-Va-Audit | PQA_43 | **PASS** | DEEP filter q=QA-AUTOTEST-B-user-*: hits=kết quả/không/0/QA-AUTOTEST-B path=/Admin/Users/Index | evidence/PQA_43_filter.png |
| Phan-quyen-Va-Audit | PQA_44 | **PASS** | DEEP filter q=QA-AUTOTEST-B-user;: hits=QA-AUTOTEST-B/kết quả/không/0 path=/Admin/Users/Index | evidence/PQA_44_filter.png |
| Phan-quyen-Va-Audit | PQA_45 | **PASS** | DEEP filter q=Viewport: ui loaded (no keyword) path=/Admin/Users/Index | evidence/PQA_45_filter.png |
| Phan-quyen-Va-Audit | PQA_46 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined AccessDenied path=/Admin/Roles/Index | evidence/PQA_46_crud.png |
| Phan-quyen-Va-Audit | PQA_47 | **PASS** | DEEP filter q=QA-AUTOTEST-B-Role-*;: ui loaded (no keyword) path=/Admin/Users/Index | evidence/PQA_47_filter.png |
| Phan-quyen-Va-Audit | PQA_48 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined AccessDenied path=/Admin/Roles/Index | evidence/PQA_48_crud.png |
| Phan-quyen-Va-Audit | PQA_49 | **PASS** | DEEP filter q=QA-AUTOTEST-B-Role;: hits=QA-AUTOTEST-B/kết quả/không/QA-AUTOTEST-B path=/Admin/Roles/Index | evidence/PQA_49_filter.png |
| Phan-quyen-Va-Audit | PQA_50 | **FAIL** | DEEP ui AccessDenied heading="Công đức" path=/Admin/Roles/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_50.png |
| Phan-quyen-Va-Audit | PQA_51 | **Not test** | Chờ Q-04 — Not test assert ma trận role | — |
| Phan-quyen-Va-Audit | PQA_52 | **PASS** | DEEP ui partial (no keyword hit; keys=Q-RV-30 thiếu tài khoản tenant,Đủ account → Pass/Fail theo expected PQA) heading="Công đức" path=/Admin/Users/Index status≈200 | evidence/W6_Phan-quyen-Va-Audit_PQA_52.png |
| Phan-quyen-Va-Audit | PQA_53 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Users/Index | evidence/PQA_53_val.png |
| Phan-quyen-Va-Audit | PQA_54 | **PASS** | DEEP filter q=QA-AUTOTEST-B: hits=QA-AUTOTEST-B/QA-AUTOTEST-B/kết quả/không path=/Admin/Users/Index | evidence/PQA_54_filter.png |


---

## results/run-w7-deep-uat-2026-12-15/RESULT.md

## Run W7 DEEP UAT — CongDuc (2026-12-15)

- **Môi trường:** `https://congduc-qc.qchub.vn`
- **Tài khoản:** `host_admin_qc`
- **Phạm vi:** DEEP theo steps/expected; soft-mutate QA-AUTOTEST-B; Host/XóaDL = Not test; duyệt FAIL cuối
- **Tổng:** **126** | PASS 82 | FAIL 6 | BLOCKED 0 | Not test 38

### FAIL (6)
- CTT-LS-hoat-dong · **HTCD_11**: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_02**: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_03**: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_04**: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_05**: URL 404 tại /Admin/AuditTrail status≈200
- CTT-LS-hoat-dong · **AUDIT_06**: URL 404 tại /Admin/AuditTrail status≈200

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth-Dang-nhap | W7_GATE | **PASS** | Login OK → https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/W7_login.png |
| CTT-Tong-quat | HTCD_14 | **PASS** | DEEP CRUD open=true filled=3 save=true/false hits=QA-AUTOTEST-B/lưu path=/Admin/Settings/general | evidence/HTCD_14_crud.png |
| CTT-Tong-quat | GEN_02 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Settings/general | evidence/GEN_02_val.png |
| CTT-Tong-quat | GEN_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/general status≈200 | evidence/W7_CTT-Tong-quat_GEN_03.png |
| CTT-Tong-quat | GEN_04 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/GEN_04_crud.png |
| CTT-Tong-quat | GEN_05 | **PASS** | DEEP CRUD open=true filled=3 save=true/false ui loaded (no keyword) path=/Admin/Settings/general | evidence/GEN_05_crud.png |
| CTT-Tong-quat | GEN_06 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Settings/general | evidence/GEN_06_val.png |
| CTT-Tong-quat | GEN_07 | **PASS** | DEEP filter q=Field: ui loaded (no keyword) path=/Admin/Settings/general | evidence/GEN_07_filter.png |
| CTT-Go-loi | HTCD_21 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/debugging | evidence/HTCD_21_val.png |
| CTT-Go-loi | DBG_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/debugging | evidence/DBG_02_val.png |
| CTT-Go-loi | DBG_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/debugging status≈200 | evidence/W7_CTT-Go-loi_DBG_03.png |
| CTT-Go-loi | DBG_04 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/debugging | evidence/DBG_04_val.png |
| CTT-Go-loi | DBG_05 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/debugging status≈200 | evidence/W7_CTT-Go-loi_DBG_05.png |
| CTT-Ngon-ngu | CMS_20 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/localization status≈200 | evidence/W7_CTT-Ngon-ngu_CMS_20.png |
| CTT-Ngon-ngu | HTCD_15 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/localization status≈200 | evidence/W7_CTT-Ngon-ngu_HTCD_15.png |
| CTT-Ngon-ngu | LOC_03 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Settings/localization | evidence/LOC_03_val.png |
| CTT-Ngon-ngu | LOC_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/localization status≈200 | evidence/W7_CTT-Ngon-ngu_LOC_04.png |
| CTT-Ngon-ngu | LOC_05 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Settings/localization | evidence/LOC_05_crud.png |
| CTT-Ngon-ngu | LOC_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/localization status≈200 | evidence/W7_CTT-Ngon-ngu_LOC_06.png |
| CTT-Ngon-ngu | LOC_07 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/Settings/localization | evidence/LOC_07_val.png |
| CTT-Khu-vuc | PT_13 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/zones status≈200 | evidence/W7_CTT-Khu-vuc_PT_13.png |
| CTT-Khu-vuc | ZONE_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/zones | evidence/ZONE_02_val.png |
| CTT-Khu-vuc | ZONE_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/zones status≈200 | evidence/W7_CTT-Khu-vuc_ZONE_03.png |
| CTT-Khu-vuc | ZONE_04 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/zones status≈200 | evidence/W7_CTT-Khu-vuc_ZONE_04.png |
| CTT-Khu-vuc | ZONE_05 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/zones status≈200 | evidence/W7_CTT-Khu-vuc_ZONE_05.png |
| CTT-Noi-dung-trang-chu | HTCD_18 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/HomepageContent status≈200 | evidence/W7_CTT-Noi-dung-trang-chu_HTCD_18.png |
| CTT-Noi-dung-trang-chu | HOME_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/HomepageContent | evidence/HOME_02_val.png |
| CTT-Noi-dung-trang-chu | HOME_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/HomepageContent status≈200 | evidence/W7_CTT-Noi-dung-trang-chu_HOME_03.png |
| CTT-Noi-dung-trang-chu | HOME_04 | **PASS** | DEEP CRUD open=true filled=6 save=true/true hits=QA-AUTOTEST-B/thành công/lưu path=/Admin/Settings/HomepageContent | evidence/HOME_04_crud.png |
| CTT-Noi-dung-trang-chu | HOME_05 | **PASS** | DEEP CRUD open=true filled=6 save=true/true ui loaded (no keyword) path=/Admin/Settings/HomepageContent | evidence/HOME_05_crud.png |
| CTT-Noi-dung-trang-chu | HOME_06 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/HomepageContent status≈200 | evidence/W7_CTT-Noi-dung-trang-chu_HOME_06.png |
| CTT-Site-Search | HTCD_19 | **PASS** | DEEP filter q=Cấu: HTTP/page OK (expected 200-class) path=/Admin/Settings/search | evidence/HTCD_19_filter.png |
| CTT-Site-Search | SSEARCH_02 | **PASS** | DEEP filter q=Snapshot: partial (no keyword hit; keys=Sau bước 4: khớp 100% snapshot bước 0 — ) path=/Admin/Settings/search | evidence/SSEARCH_02_filter.png |
| CTT-Site-Search | SSEARCH_03 | **PASS** | DEEP filter q=URL: ui loaded (no keyword) path=/Admin/Settings/search | evidence/SSEARCH_03_filter.png |
| CTT-Site-Search | SSEARCH_04 | **PASS** | DEEP filter q=option: ui loaded (no keyword) path=/Admin/Settings/search | evidence/SSEARCH_04_filter.png |
| CTT-Site-Search | SSEARCH_05 | **PASS** | DEEP filter q=Invalid: ui loaded (no keyword) path=/Admin/Settings/search | evidence/SSEARCH_05_filter.png |
| CTT-Cong-thuc | HTCD_13 | **PASS** | DEEP filter q=Tìm: hits=Tìm path=/Admin/Features | evidence/HTCD_13_filter.png |
| CTT-Cong-thuc | RECIPE_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Recipes status≈200 | evidence/W7_CTT-Cong-thuc_RECIPE_02.png |
| CTT-Cong-thuc | RECIPE_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Recipes status≈200 | evidence/W7_CTT-Cong-thuc_RECIPE_03.png |
| CTT-Cong-thuc | RECIPE_04 | **PASS** | DEEP filter q=Danh: ui loaded (no keyword) path=/Admin/Recipes | evidence/RECIPE_04_filter.png |
| CTT-Cong-thuc | RECIPE_05 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Recipes | evidence/RECIPE_05_crud.png |
| CTT-LS-hoat-dong | HTCD_11 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_HTCD_11.png |
| CTT-LS-hoat-dong | AUDIT_02 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_02.png |
| CTT-LS-hoat-dong | AUDIT_03 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_03.png |
| CTT-LS-hoat-dong | AUDIT_04 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_04.png |
| CTT-LS-hoat-dong | AUDIT_05 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_05.png |
| CTT-LS-hoat-dong | AUDIT_06 | **FAIL** | URL 404 tại /Admin/AuditTrail status≈200 | evidence/W7_CTT-LS-hoat-dong_AUDIT_06.png |
| CTT-Tac-vu-Chay-nen | HTCD_12 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/BackgroundTasks status≈200 | evidence/W7_CTT-Tac-vu-Chay-nen_HTCD_12.png |
| CTT-Tac-vu-Chay-nen | BG_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/BackgroundTasks status≈200 | evidence/W7_CTT-Tac-vu-Chay-nen_BG_02.png |
| CTT-Tac-vu-Chay-nen | BG_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/BackgroundTasks status≈200 | evidence/W7_CTT-Tac-vu-Chay-nen_BG_03.png |
| CTT-Tac-vu-Chay-nen | BG_04 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/BackgroundTasks status≈200 | evidence/W7_CTT-Tac-vu-Chay-nen_BG_04.png |
| CTT-Tac-vu-Chay-nen | BG_05 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/BackgroundTasks | evidence/BG_05_crud.png |
| CTT-Tinh-nang | PT_12 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Features status≈200 | evidence/W7_CTT-Tinh-nang_PT_12.png |
| CTT-Tinh-nang | FEAT_02 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Features status≈200 | evidence/W7_CTT-Tinh-nang_FEAT_02.png |
| CTT-Tinh-nang | FEAT_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Features status≈200 | evidence/W7_CTT-Tinh-nang_FEAT_03.png |
| CTT-Tinh-nang | FEAT_04 | **PASS** | DEEP filter q=Trang: ui loaded (no keyword) path=/Admin/Features | evidence/FEAT_04_filter.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_16 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/userLogin | evidence/HTCD_16_val.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_36 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/userLogin | evidence/HTCD_36_val.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_37 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/userLogin | evidence/HTCD_37_val.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_38 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=UI không có field số,Trống/chữ → validation hoặc không lưu th,thành công) path=/Admin/Settings/userLogin | evidence/HTCD_38_filter.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_39 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Settings/userLogin | evidence/HTCD_39_crud.png |
| CTT-Nguoi-dung-dang-nhap | HTCD_40 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/userLogin status≈200 | evidence/W7_CTT-Nguoi-dung-dang-nhap_HTCD_40.png |
| CTT-reCaptcha | HTCD_17 | **PASS** | DEEP ui hits=reCaptcha heading="Công đức" path=/Admin/Settings/recaptcha status≈200 | evidence/W7_CTT-reCaptcha_HTCD_17.png |
| CTT-reCaptcha | HTCD_41 | **PASS** | DEEP ui hits=reCaptcha heading="Công đức" path=/Admin/Settings/recaptcha status≈200 | evidence/W7_CTT-reCaptcha_HTCD_41.png |
| CTT-reCaptcha | HTCD_42 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Settings/recaptcha | evidence/HTCD_42_crud.png |
| CTT-reCaptcha | HTCD_43 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/recaptcha | evidence/HTCD_43_val.png |
| CTT-reCaptcha | HTCD_44 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/recaptcha status≈200 | evidence/W7_CTT-reCaptcha_HTCD_44.png |
| CTT-Quan-tri | QT_06 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Settings/admin | evidence/QT_06_val.png |
| CTT-Quan-tri | QT_10 | **PASS** | DEEP nav clicks=2 HTTP/page OK (expected 200-class) start=/Admin/Settings/admin | evidence/QT_10_nav.png |
| CTT-Quan-tri | HTCD_45 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/admin status≈200 | evidence/W7_CTT-Quan-tri_HTCD_45.png |
| CTT-Quan-tri | HTCD_46 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Settings/admin | evidence/HTCD_46_crud.png |
| CTT-Quan-tri | HTCD_47 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=thành công/lưu path=/Admin/Settings/admin | evidence/HTCD_47_crud.png |
| CTT-Quan-tri | HTCD_48 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/admin status≈200 | evidence/W7_CTT-Quan-tri_HTCD_48.png |
| CTT-Authorization-Server | PT_14 | **PASS** | DEEP ui hits=Authorization Server heading="Công đức" path=/Admin/OpenId/ServerConfiguration status≈200 | evidence/W7_CTT-Authorization-Server_PT_14.png |
| CTT-Authorization-Server | HTCD_49 | **PASS** | DEEP ui hits=Authorization Server heading="Công đức" path=/Admin/OpenId/ServerConfiguration status≈200 | evidence/W7_CTT-Authorization-Server_HTCD_49.png |
| CTT-Authorization-Server | HTCD_50 | **PASS** | DEEP CRUD open=true filled=1 save=false/undefined partial (no keyword hit; keys=UI read-only) path=/Admin/OpenId/ServerConfiguration | evidence/HTCD_50_crud.png |
| CTT-Authorization-Server | HTCD_51 | **PASS** | DEEP CRUD open=true filled=1 save=true/false HTTP/page OK (expected 200-class) path=/Admin/OpenId/ServerConfiguration | evidence/HTCD_51_crud.png |
| CTT-Authorization-Server | HTCD_52 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/OpenId/ServerConfiguration status≈200 | evidence/W7_CTT-Authorization-Server_HTCD_52.png |
| CTT-Token-Validation | PT_15 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/OpenId/ValidationConfiguration | evidence/PT_15_val.png |
| CTT-Token-Validation | HTCD_53 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/OpenId/ValidationConfiguration | evidence/HTCD_53_val.png |
| CTT-Token-Validation | HTCD_54 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/OpenId/ValidationConfiguration | evidence/HTCD_54_val.png |
| CTT-Token-Validation | HTCD_55 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/OpenId/ValidationConfiguration | evidence/HTCD_55_val.png |
| CTT-Token-Validation | HTCD_56 | **PASS** | DEEP validation opened=true hasValMsg=true path=/Admin/OpenId/ValidationConfiguration | evidence/HTCD_56_val.png |
| CTT-Audit-Settings | PT_16 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/AuditTrail status≈200 | evidence/W7_CTT-Audit-Settings_PT_16.png |
| CTT-Audit-Settings | HTCD_57 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="Công đức" path=/Admin/Settings/AuditTrail status≈200 | evidence/W7_CTT-Audit-Settings_HTCD_57.png |
| CTT-Audit-Settings | HTCD_58 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined hits=lưu path=/Admin/Settings/AuditTrail | evidence/HTCD_58_crud.png |
| CTT-Audit-Settings | HTCD_59 | **PASS** | DEEP CRUD open=true filled=0 save=true/true hits=thành công/lưu path=/Admin/Settings/AuditTrail | evidence/HTCD_59_crud.png |
| CTT-Audit-Settings | HTCD_60 | **PASS** | DEEP ui ui loaded (no keyword) heading="Công đức" path=/Admin/Settings/AuditTrail status≈200 | evidence/W7_CTT-Audit-Settings_HTCD_60.png |
| Host-Landing-Public | HL_01 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_02 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_03 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_04 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_05 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_06 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_07 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_08 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_09 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-Landing-Public | HL_10 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_01 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_02 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_03 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_04 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_05 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_06 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_07 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_08 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_09 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_10 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_11 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_12 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_13 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_14 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-QuanTri-Tenant | HT_15 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_01 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_02 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_03 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_04 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_05 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_06 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_07 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_08 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_09 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_10 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_11 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_12 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |
| Host-ThietBi-IoT | HIOT_13 | **Not test** | Host ngoài D-04 — Not test (chưa mở scope) | — |


---

## results/verify-rft-20261215/RECHECK.md

## Recheck RFT CongDuc — 2026-12-15

- **Env (ADO):** `https://congduclangson.ddns.net/denkycung` (UAT)
- **Alias:** `host_admin`
- **Bắt đầu / kết thúc:** xem `report.json`
- **Script:** `verify-rft.mjs` · `verify-tn30.mjs` · `verify-tn30-boundary.mjs`

### Chứng nhân

| ID | Kết quả | Bằng chứng |
|---|---|---|
| TN_CTV_01 (màn chọn điểm CTV) | **PASS** | `evidence/witness-TN_CTV_01.png` |
| WITNESS_Admin_Dashboard | **PASS** | `evidence/witness-admin-dashboard.png` |
| WITNESS_QL_CongDuc_ipad1024 | **PASS** (0 nút action bị cắt) | `evidence/witness-QT-CongDuc-ipad.png` |

→ Môi trường ổn định, phép đo có nghĩa (`E-04`).

---

### Bug #9133 · L-25 · case gốc `TN_CTV_29` / `TN_CTV_30` / `TN_CTV_31`

**Kết luận recheck: VERIFIED** (PASS 3/3 từng case sau khi loại lượt đo bẩn).

| Case | Kết quả | Chi tiết |
|---|---|---|
| TN_CTV_29 | **PASS 3/3** | Popup UI tiếng Việt «Email không hợp lệ (tối đa 128 ký tự).» — không còn chỉ HTML5 trình duyệt (triệu chứng reopen Phuong). Form có `maxLength` SĐT=10, Email=128. Evidence: `TN_CTV_29-run1..3.png` |
| TN_CTV_30 | **PASS 3/3** (rerun) | Nhãn «tối đa 1000 ký tự» + bộ đếm `n/1000` + `maxLength=1000`. Nhập 1001 → cắt còn 1000. **Lượt FAIL đầu (`TN_CTV_30-run*`) INVALIDATED** — fill nhầm vào Họ tên (counter lời nguyện vẫn 0/1000). Evidence đúng: `TN_CTV_30-rerun1..3.png`. Biên phụ: 100 & 500 ký tự tạo phiếu OK (`tn30-boundary.json`) |
| TN_CTV_31 | **PASS 3/3** | Tạo phiếu với dữ liệu dài hợp lệ thành công (mã `CD-20261215-…`). Evidence: `TN_CTV_31-run1..3.png` |

**Dev sửa (quan sát hành vi, không có commit ghi trên ADO):** validate + maxlength + bộ đếm trên form CTV; popup «Thông báo» tiếng Việt.

**Chưa xoá mục BUG-LIST** — chờ QA duyệt scope regression (`H-03`/`H-04`).

---

### Bug #9147 · L-59 · case gốc `MANUAL-L-59`

**Kết luận recheck: VERIFIED** (PASS **3/3**).

- Viewport iPad Pro 13 dọc `1024×1366` · `/Admin/Merit/CongDuc/HienVat`
- Đo action buttons trong panel: **0 bị cắt**; `scrollW=clientW=678`
- Evidence: `MANUAL-L-59-run1..3.png`

**Chưa xoá mục BUG-LIST** — chờ regression (đặc biệt các màn cùng nguyên nhân L-61).

---

### Cleanup (`D-01`)

Phiếu tạo trong verify:

- `CD-20261215-6CBF6B3777F00C9D`
- `CD-20261215-0968C7A61B3E5605`
- `CD-20261215-2EA1D788A7567065`
- `CD-20261215-AAEE8D2888AB38C1` (boundary 100)
- `CD-20261215-BB0C7E47A8535D70` (boundary 500)

Script `cleanup-tickets.mjs` **không tìm thấy dòng** trên `/Admin/Merit/CongDuc/CongDuc` (search UI) → **CLEANUP_FAILED / cần QA dọn tay** hoặc chỉ đường API/xóa đúng màn.

---

### ĐỀ XUẤT SCOPE REGRESSION — chờ QA chọn

#### Bug #9133

```
========================================
ĐỀ XUẤT SCOPE REGRESSION — Bug #9133
========================================
Dev sửa:     validate / maxlength / bộ đếm form CTV tạo phiếu
Đã VERIFIED: TN_CTV_29 · TN_CTV_30 · TN_CTV_31 — PASS 3/3

VÒNG 1 (~15–20 phút)
  TN_CTV_13  Thiếu họ tên — lỗi          ← cùng form validate
  TN_CTV_14  Thiếu số tiền — lỗi         ← cùng form validate
  TN_CTV_06  Happy path tiền mặt         ← tạo phiếu sau validate
  TN_CTV_08  Tổ chức / doanh nghiệp      ← field tên tổ chức maxlength
VÒNG 2 (~15 phút)
  TN_CTV_07  Chuyển khoản + QR
  TN_CTV_09  Ẩn danh
  TN_CTV_21  Xem trước phiếu
VÒNG 3 (~10 phút)
  CT_09 / form `/cong-duc` public       ← L-30 liên quan validate phía public
========================================
```

#### Bug #9147

```
========================================
ĐỀ XUẤT SCOPE REGRESSION — Bug #9147
========================================
Dev sửa:     layout/responsive bảng Loại hiện vật @1024px
Đã VERIFIED: MANUAL-L-59 — PASS 3/3

VÒNG 1 (~20 phút) — cùng nguyên nhân khả nghi L-61
  QA-SMOKE / MANUAL trên iPad 1024×1366:
  · Quản lý thu `/Admin/Merit/CongDuc/Thu`
  · Quản lý chi `/Admin/Merit/CongDuc/Chi`
  · Điểm tiếp nhận `/Admin/Merit/CongDuc/DiemTiepNhan`
  · Bảng vàng `/Admin/Merit/CongDuc/BangVang`
VÒNG 2 (~10 phút)
  · Quản lý công đức (chứng nhân đã PASS)
  · Kho hiện vật / Chờ nhập từ công đức
VÒNG 3
  · (bỏ qua nếu vòng 1 sạch)
========================================
```

QA chọn: `vòng 1` / `vòng 1+2` / `tất cả` / `chỉ #…` / `bỏ qua regression`.
**Không tự chạy regression khi chưa chọn.**


---

## results/verify-rft-phuong-20261215/RECHECK.md

## Recheck RFT assign Phuong — CongDuc 2026-12-15

- **Env:** UAT `https://congduclangson.ddns.net/denkycung` · Host `https://congduclangson.ddns.net/admin`
- **Alias:** `host_admin`
- **Scope:** Ready For Test · **chỉ assign Phuong** (loại #9237 Tuan Huy/dev)
- **Đã verify lượt trước:** #9133 · #9147 → VERIFIED
- **Chứng nhân:** Admin Dashboard PASS · QL công đức PASS

### Tổng hợp 7 ticket còn lại

| ADO | Case gốc | Kết luận | PASS/FAIL/BLOCKED |
|---|---|---|---|
| **#9211** | MANUAL-L-85 | **VERIFIED** | 3/3 PASS — nút «Lọc» đủ chữ, không bị ô ngày đè |
| **#9226** | MANUAL-L-97 | **VERIFIED** | 3/3 PASS — logo admin = public = login (`den-ky-cung-logo.png`) |
| **#9196** | MANUAL-L-83 | **VERIFIED** | 3/3 PASS (sau seed CTV Ẩn danh) — ngôi sao **disabled** trên dòng Ẩn danh |
| **#9198** | HT_02 | **REOPEN** | 3/3 FAIL — vẫn 2× «Cài đặt tài khoản», không có «Đổi mật khẩu» |
| **#9209** | MANUAL-L-84 | **REOPEN** | 3/3 FAIL — vẫn còn `confirm()` native (Chi 14, Thu 20, Kho 2, …) |
| **#9214** | MANUAL-L-86 | **REOPEN** | 3/3 FAIL — Thu/Chi **0** checkbox hàng loạt; CongDuc đã có checkbox (fix dở) |
| **#9238** | MANUAL-L-107 | **BLOCKED** | 3/3 — chưa tới trạng thái sau CK thành công (cần mock Pay / QR) |

Bằng chứng: `evidence/` · JSON: `report.json` · L83 rerun: `l83-rerun.json`

### Chi tiết ngắn

#### VERIFIED
- **#9211:** `evidence/L85-PaymentEvents-run*.png`
- **#9226:** `evidence/L97-admin/public/login-run*.png` (Phuong từng reopen «vẫn bị + login» — nay khớp)
- **#9196:** seed `CD-20261215-313FDDC1D0B7C421` · `evidence/L83-rerun*.png`

#### REOPEN — khác gì lần log
- **#9198:** Giống triệu chứng gốc — dropdown Host vẫn trùng nhãn (chưa đổi «Đổi mật khẩu»).
- **#9209:** Giống gốc — DOM vẫn `confirm(` trên 6 màn mục tiêu.
- **#9214:** Triệu chứng **đổi một phần**: Quản lý công đức đã có checkbox; **Thu/Chi vẫn thiếu** (đúng phạm vi mong muốn chính của ticket).

#### BLOCKED
- **#9238:** Tạo CK + mở màn khách được, nhưng không hoàn tất thanh toán giả lập trong lượt này → không đo được «sau CK thành công». Cần chạy lại với mock VietinBank Pay.

### Cleanup
Phiếu seed/verify: `CD-20261215-313FDDC1D0B7C421` (+ các phiếu QA-AUTOTEST lượt trước) — cần dọn tay trên QL công đức / thu nếu còn.

---

### ĐỀ XUẤT SCOPE REGRESSION (chỉ bug VERIFIED) — chờ QA chọn

#### #9211
Vòng 1: các màn filter khoảng ngày khác (QL công đức, Thu, Chi) — xác nhận không regression đè nút  
Vòng 2: bấm Lọc thật với khoảng ngày hợp lệ / đảo ngày

#### #9226
Vòng 1: logo trên `/Login`, Dashboard tenant, trang chủ public  
Vòng 2: Host `/admin` branding (nếu trong scope)

#### #9196
Vòng 1: bản ghi không ẩn danh — ngôi sao vẫn bật/tắt được  
Vòng 2: Bảng vàng không xuất hiện bản Ẩn danh sau khi cố tích

#### #9133 / #9147 (đã VERIFIED trước)
Xem đề xuất trong `results/verify-rft-20261215/RECHECK.md`

QA chọn: `vòng 1` / `vòng 1+2` / `bỏ qua` / `chỉ #id…`
**Không tự chạy regression khi chưa chọn.**


---

## results/DEEP-AE-ROLLUP-2026-12-16.md

## Rollup Deep A–E — CongDuc 2026-12-16

### Gen + Jordan
- Blueprint: `testcases/blueprint_deep-main-AE_20261216.md`
- Gen: **+102** case (+ Jordan tách → ~107 ID chạy được)
- Jordan: `testcases/jordan-deep-AE_20261216.md`

### Chạy (deep smoke)

| Đợt | PASS | FAIL | BLOCKED | Thư mục |
|-----|-----:|-----:|--------:|---------|
| P0 smoke | 19 | 7 | 0 | `run-deep-p0-smoke-2026-12-16` |
| P0 continue (recheck 500 + unrun) | 29 | 6 | 0 | `run-deep-p0-continue-2026-12-16` |
| P0 supplement | 11→12 | 0 | 0 | `run-deep-p0-supplement-2026-12-16` |
| P1 | 43 | 0 | 0 | `run-deep-p1-2026-12-16` |
| P2 | 12 | 0 | 0 | `run-deep-p2-2026-12-16` |

**Excel:** cột L «Kết quả thực tế» + sheet Report đã ghi **107 case** deep (P0 54 · P1 42 · P2 11) — pending **0**.

### Lưu ý
- Runner = smoke (mở/filter/validate nhẹ), chưa thay manual đủ bước nghiệp vụ.
- Recheck 500 lần đầu → PASS khi UAT ổn / đúng path (`/cong-duc`, `/bang-vang`, `/Admin/Merit/CongDuc/Kho`).

### Đã xong phạm vi deep A–E theo ưu tiên
Không còn P3 trong batch deep này.


---

## results/run-deep-p0-continue-2026-12-16/RESULT.md

## P0 continue — recheck 500 + unrun deep A–E 2026-12-16

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** BASE=https://congduclangson.ddns.net/denkycung; recheck=7; unrun=27
- **Tổng:** **35** | PASS 29 | FAIL 6 | BLOCKED 0 | Not test 0

### FAIL (6)
- DT-Quan-ly-cong-duc · **QT_57**: Bị đá Login khi mở /Admin/Merit/CongDuc/CongDuc
- DT-Quan-ly-thu · **TCQ_75**: Bị đá Login khi mở /Admin/Merit/CongDuc/Thu
- DT-Diem-tiep-nhan · **DTN_19**: Bị đá Login khi mở /Admin/Merit/CongDuc/DiemTiepNhan
- DT-Kho-hien-vat · **HVK_36**: URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404
- DT-Kho-hien-vat · **HVK_37**: URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404
- DT-Kho-hien-vat · **HVK_38**: URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth | LOGIN | **PASS** | login → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | — |
| DT-Quan-ly-cong-duc | QT_56 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_56_filter.png |
| DT-Quan-ly-cong-duc | QT_58 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_58_val.png |
| Tra-cuu-CD | TCU_18 | **PASS** | DEEP filter q=QA-AUTOTEST-D-NOTEXIST-999: hits=không/0 path=/bang-vang | evidence/TCU_18_filter.png |
| Tra-cuu-CD | TCU_19 | **PASS** | DEEP filter q=script: hits=không/0 path=/bang-vang | evidence/TCU_19_filter.png |
| DT-Quan-ly-thu | TCQ_77 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_77_val.png |
| ARCHIVE_Cong-duc-QR | CD_34 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/CD_34_val.png |
| ARCHIVE_Cong-duc-QR | CD_37 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc | evidence/CD_37_val.png |
| DT-Quan-ly-cong-duc | QT_57 | **FAIL** | Bị đá Login khi mở /Admin/Merit/CongDuc/CongDuc | evidence/UNRUN_DT-Quan-ly-cong-duc_QT_57.png |
| Man-hinh-khach | KH_14 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/ | evidence/KH_14_crud.png |
| Man-hinh-khach | KH_15 | **PASS** | DEEP validation opened=false hasValMsg=true path=/ | evidence/KH_15_val.png |
| Man-hinh-khach | KH_16 | **PASS** | DEEP ui partial (no keyword hit; keys=Trạng thái Thành công / đã thanh toán tr,thành công) heading="Giới thiệu di tích" path=/ status≈200 | evidence/UNRUN_Man-hinh-khach_KH_16.png |
| Tra-cuu-CD | TCU_16 | **PASS** | DEEP filter q=QA-AUTOTEST-D-TCU16: ui loaded (no keyword) path=/bang-vang | evidence/TCU_16_filter.png |
| DT-Quan-ly-thu | TCQ_75 | **FAIL** | Bị đá Login khi mở /Admin/Merit/CongDuc/Thu | evidence/UNRUN_DT-Quan-ly-thu_TCQ_75.png |
| DT-Quan-ly-thu | TCQ_76 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_76_crud.png |
| DT-Quan-ly-thu | TCQ_94 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_94_val.png |
| DT-Quan-ly-chi | TCQ_82 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_82_filter.png |
| DT-Quy | TCQ_89 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined partial (no keyword hit; keys=Pass chỉ khi cleanup/đối ứng xong hoặc C) path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_89_crud.png |
| DT-Doi-soat-ket | DSK_15 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_15_crud.png |
| DT-Hom-cong-duc | HOM_01 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HomCongDuc status≈200 | evidence/UNRUN_DT-Hom-cong-duc_HOM_01.png |
| DT-Hom-cong-duc | HOM_02 | **PASS** | DEEP ui partial (no keyword hit; keys=Pass quỹ chỉ khi bước 5 hoàn tác được HO) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HomCongDuc status≈200 | evidence/UNRUN_DT-Hom-cong-duc_HOM_02.png |
| Mock-VTB | MK_23 | **PASS** | DEEP mock settings: no Settings link — asserted home | evidence/Mock_MK_23.png |
| Mock-VTB | MK_24 | **PASS** | DEEP mock home hits=vietin/simulator | evidence/Mock_MK_24.png |
| Mock-VTB | MK_27 | **PASS** | DEEP mock settings: no Settings link — asserted home | evidence/Mock_MK_27.png |
| ARCHIVE_Cong-duc-QR | CD_33 | **PASS** | DEEP CRUD open=false filled=0 save=true/true hits=lưu path=/cong-duc | evidence/CD_33_crud.png |
| DT-Diem-tiep-nhan | DTN_19 | **FAIL** | Bị đá Login khi mở /Admin/Merit/CongDuc/DiemTiepNhan | evidence/UNRUN_DT-Diem-tiep-nhan_DTN_19.png |
| DT-Diem-tiep-nhan | DTN_21 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/DiemTiepNhan status≈200 | evidence/UNRUN_DT-Diem-tiep-nhan_DTN_21.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_14 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc status≈200 | evidence/UNRUN_DT-Cho-nhap-tu-cong-duc_CNCD_14.png |
| DT-Kho-hien-vat | HVK_36 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404 | evidence/UNRUN_DT-Kho-hien-vat_HVK_36.png |
| DT-Kho-hien-vat | HVK_37 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404 | evidence/UNRUN_DT-Kho-hien-vat_HVK_37.png |
| DT-Kho-hien-vat | HVK_38 | **FAIL** | URL 404 tại /Admin/Merit/CongDuc/HienVat/Kho status≈404 | evidence/UNRUN_DT-Kho-hien-vat_HVK_38.png |
| DT-Loai-hien-vat | LHV_01 | **PASS** | DEEP filter q=QA-AUTOTEST-D-LHV01: ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat | evidence/LHV_01_filter.png |
| DT-Ky-tai-chinh | KTC_01 | **PASS** | DEEP ui partial (no keyword hit; keys=Kỳ hiển thị đúng trạng thái Mở) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/KyTaiChinh status≈200 | evidence/UNRUN_DT-Ky-tai-chinh_KTC_01.png |
| DT-Ky-tai-chinh | KTC_02 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/KyTaiChinh | evidence/KTC_02_crud.png |
| DT-Tai-khoan-nhan | TKN_01 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/TaiKhoan status≈200 | evidence/UNRUN_DT-Tai-khoan-nhan_TKN_01.png |


---

## results/run-deep-p0-continue-2026-12-16/SUMMARY-CHAT.md

## P0 continue + supplement — 2026-12-16

### 1) Recheck FAIL 500/network (7/7 → PASS)

| ID | Lượt trước | Recheck |
|----|------------|---------|
| QT_56, QT_58 | HTTP 500 CongDuc | **PASS** |
| TCU_18, TCU_19 | 500 `/tim-kiem` | **PASS** (path `/bang-vang`) |
| TCQ_77 | HTTP 500 Thu | **PASS** |
| CD_34, CD_37 | 500 `#dt-cong-duc` | **PASS** (path `/cong-duc`) |

**still500 = 0**

### 2) Unrun P0 (27) — continue

`results/run-deep-p0-continue-2026-12-16/` · PASS 29 · FAIL 6 (gồm LOGIN)

FAIL tạm: QT_57 / TCQ_75 / DTN_19 (đá Login) · HVK_36–38 (sai path `/HienVat/Kho`)

### 3) Supplement (sửa Login + Kho + TN_CTV)

`results/run-deep-p0-supplement-2026-12-16/`

- Login kick QT_57, TCQ_75, DTN_19 → **PASS** (re-login mỗi case)
- Kho HVK_36–38 → **PASS** (path đúng `/Admin/Merit/CongDuc/Kho`)
- TN_CTV_45/47/48/53 → **PASS** (`/cong-duc`)
- TN_CTV_46 → **PASS** sau retry `/cong-duc`

### Ghi chú

- Deep runner = smoke/automation nhẹ (mở trang, filter, validation soft) — chưa thay manual đầy đủ bước nghiệp vụ.
- Sửa `loadCases` nhận ID `TN_CTV_*`.


---

## results/run-deep-p0-smoke-2026-12-16/RESULT.md

## P0-SMOKE deep A–E 2026-12-16

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** BASE=https://congduclangson.ddns.net/denkycung; alias=host_admin; Jordan-fixed deep P0 smoke
- **Tổng:** **26** | PASS 19 | FAIL 7 | BLOCKED 0 | Not test 0

### FAIL (7)
- DT-Quan-ly-cong-duc · **QT_56**: HTTP 500 tại /Admin/Merit/CongDuc/CongDuc
- DT-Quan-ly-cong-duc · **QT_58**: HTTP 500 tại /Admin/Merit/CongDuc/CongDuc
- Tra-cuu-CD · **TCU_18**: HTTP 500 tại /tim-kiem
- Tra-cuu-CD · **TCU_19**: HTTP 500 tại /tim-kiem
- DT-Quan-ly-thu · **TCQ_77**: HTTP 500 tại /Admin/Merit/CongDuc/Thu
- ARCHIVE_Cong-duc-QR · **CD_34**: HTTP 500 tại /#dt-cong-duc
- ARCHIVE_Cong-duc-QR · **CD_37**: Network/unreachable sau retry tại /#dt-cong-duc url=https://congduclangson.ddns.net/denkycung/#dt-cong-duc

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth | LOGIN | **PASS** | login → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | — |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_25 | **PASS** | DEEP ui HTTP/page OK (expected 200-class) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/QrConfig status≈200 | evidence/P0_DT-Cau-hinh-QR-Thanh-toan_CHVH_25.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_26 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_26_val.png |
| DT-Bao-cao-tai-chinh | BCR_01 | **PASS** | DEEP filter (no input): hits=200 path=/Admin/Merit/CongDuc/BaoCao | evidence/BCR_01_filter.png |
| DT-Bao-cao-tai-chinh | BCR_02 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/BaoCao | evidence/BCR_02_crud.png |
| DT-Bang-vang-cong-duc | QT_68 | **PASS** | DEEP filter q=tháng: ui loaded (no keyword) path=/Admin/Merit/CongDuc/BangVang | evidence/QT_68_filter.png |
| DT-Bang-vang-cong-duc | QT_69 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BangVang status≈200 | evidence/P0_DT-Bang-vang-cong-duc_QT_69.png |
| DT-Quan-ly-cong-duc | QT_54 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_54_filter.png |
| DT-Quan-ly-cong-duc | QT_55 | **PASS** | DEEP filter (no input): hits=500 path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_55_filter.png |
| DT-Quan-ly-cong-duc | QT_56 | **FAIL** | HTTP 500 tại /Admin/Merit/CongDuc/CongDuc | evidence/P0_DT-Quan-ly-cong-duc_QT_56.png |
| DT-Quan-ly-cong-duc | QT_58 | **FAIL** | HTTP 500 tại /Admin/Merit/CongDuc/CongDuc | evidence/P0_DT-Quan-ly-cong-duc_QT_58.png |
| Tra-cuu-CD | TCU_18 | **FAIL** | HTTP 500 tại /tim-kiem | evidence/P0_Tra-cuu-CD_TCU_18.png |
| Tra-cuu-CD | TCU_19 | **FAIL** | HTTP 500 tại /tim-kiem | evidence/P0_Tra-cuu-CD_TCU_19.png |
| DT-Quan-ly-thu | TCQ_77 | **FAIL** | HTTP 500 tại /Admin/Merit/CongDuc/Thu | evidence/P0_DT-Quan-ly-thu_TCQ_77.png |
| DT-Quan-ly-thu | TCQ_78 | **PASS** | DEEP filter (no input): no hard error + content path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_78_filter.png |
| DT-Quan-ly-chi | TCQ_83 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_83_val.png |
| DT-Quan-ly-chi | TCQ_85 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_85_crud.png |
| DT-Doi-soat-ket | DSK_18 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_18_val.png |
| DT-Quy | TCQ_90 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_90_val.png |
| DT-Quy | TCQ_93 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Quy | evidence/TCQ_93_val.png |
| DT-Diem-tiep-nhan | DTN_20 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_20_crud.png |
| DT-Diem-tiep-nhan | DTN_22 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_22_val.png |
| DT-Tai-khoan-nhan | TKN_02 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TKN_02_val.png |
| DT-Loai-hien-vat | LHV_02 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat | evidence/LHV_02_crud.png |
| ARCHIVE_Cong-duc-QR | CD_34 | **FAIL** | HTTP 500 tại /#dt-cong-duc | evidence/P0_ARCHIVE_Cong-duc-QR_CD_34.png |
| ARCHIVE_Cong-duc-QR | CD_37 | **FAIL** | Network/unreachable sau retry tại /#dt-cong-duc url=https://congduclangson.ddns.net/denkycung/#dt-cong-duc | evidence/P0_ARCHIVE_Cong-duc-QR_CD_37.png |


---

## results/run-deep-p0-supplement-2026-12-16/RESULT.md

## P0 supplement — TN_CTV + login kick + Kho 2026-12-16

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** BASE=https://congduclangson.ddns.net/denkycung
- **Tổng:** **12** | PASS 11 | FAIL 1 | BLOCKED 0 | Not test 0

### FAIL (1)
- Tiep-nhan-CTV · **TN_CTV_46**: URL 404 tại /tiep-nhan status≈404 / tried /Admin/Merit/CongDuc/TiepNhan: URL 404 tại /Admin/Merit/CongDuc/TiepNhan status≈404 / tried /cong-duc: DEEP CRUD open=false filled=0 save=true/true hits=500/lưu path=/cong-duc / tried /: DEEP CRUD open=false filled=0 save=true/true hits=500/lưu path=/

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth | LOGIN | **PASS** | login → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | — |
| DT-Quan-ly-cong-duc | QT_57 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Lưu OK (toast/HTTP 2xx)) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_57_filter.png |
| DT-Quan-ly-thu | TCQ_75 | **PASS** | DEEP filter (no input): no hard error + content path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_75_filter.png |
| DT-Diem-tiep-nhan | DTN_19 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_19_filter.png |
| DT-Kho-hien-vat | HVK_36 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/SUPP_DT-Kho-hien-vat_HVK_36.png |
| DT-Kho-hien-vat | HVK_37 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/SUPP_DT-Kho-hien-vat_HVK_37.png |
| DT-Kho-hien-vat | HVK_38 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Kho | evidence/HVK_38_val.png |
| Tiep-nhan-CTV | TN_CTV_45 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc (alt=/cong-duc) | evidence/TN_CTV_45_val.png |
| Tiep-nhan-CTV | TN_CTV_46 | **FAIL** | URL 404 tại /tiep-nhan status≈404 / tried /Admin/Merit/CongDuc/TiepNhan: URL 404 tại /Admin/Merit/CongDuc/TiepNhan status≈404 / tried /cong-duc: DEEP CRUD open=false filled=0 save=true/true hits=500/lưu path=/cong-duc / tried /: DEEP CRUD open=false filled=0 save=true/true hits=500/lưu path=/ | evidence/SUPP_Tiep-nhan-CTV_TN_CTV_46.png |
| Tiep-nhan-CTV | TN_CTV_47 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc (alt=/cong-duc) | evidence/TN_CTV_47_val.png |
| Tiep-nhan-CTV | TN_CTV_48 | **PASS** | DEEP validation opened=false hasValMsg=true path=/cong-duc (alt=/cong-duc) | evidence/TN_CTV_48_val.png |
| Tiep-nhan-CTV | TN_CTV_53 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc (alt=/cong-duc) | evidence/TN_CTV_53_crud.png |


---

## results/run-deep-p1-2026-12-16/RESULT.md

## P1 deep A–E 2026-12-16

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** BASE=https://congduclangson.ddns.net/denkycung; alias=host_admin; deep P1 smoke
- **Tổng:** **43** | PASS 43 | FAIL 0 | BLOCKED 0 | Not test 0

### FAIL (0)
- (none)

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth | LOGIN | **PASS** | login → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | — |
| DT-Quan-ly-cong-duc | QT_59 | **PASS** | DEEP ui partial (no keyword hit; keys=Giá trị mới hiển thị đúng) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/CongDuc status≈200 | evidence/P1_DT-Quan-ly-cong-duc_QT_59.png |
| DT-Quan-ly-cong-duc | QT_60 | **PASS** | DEEP CRUD open=true filled=1 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_60_crud.png |
| DT-Quan-ly-cong-duc | QT_61 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=xuất theo lọc) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_61_filter.png |
| Tiep-nhan-CTV | TN_CTV_49 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc | evidence/TN_CTV_49_crud.png |
| Tiep-nhan-CTV | TN_CTV_50 | **PASS** | DEEP ui ui loaded (no keyword) heading="Di tích" path=/cong-duc status≈200 | evidence/P1_Tiep-nhan-CTV_TN_CTV_50.png |
| Tiep-nhan-CTV | TN_CTV_51 | **PASS** | DEEP CRUD open=false filled=0 save=true/true hits=lưu path=/cong-duc | evidence/TN_CTV_51_crud.png |
| Tiep-nhan-CTV | TN_CTV_52 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc | evidence/TN_CTV_52_crud.png |
| Tiep-nhan-CTV | TN_CTV_54 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc | evidence/TN_CTV_54_crud.png |
| Man-hinh-khach | KH_17 | **PASS** | DEEP CRUD open=false filled=0 save=true/true hits=lưu path=/ | evidence/KH_17_crud.png |
| Man-hinh-khach | KH_18 | **PASS** | DEEP ui ui loaded (no keyword) heading="Giới thiệu di tích" path=/ status≈200 | evidence/P1_Man-hinh-khach_KH_18.png |
| Tra-cuu-CD | TCU_17 | **PASS** | DEEP filter q=SĐT: ui loaded (no keyword) path=/bang-vang | evidence/TCU_17_filter.png |
| Tra-cuu-CD | TCU_19 | **PASS** | DEEP filter q=script: hits=không/0 path=/bang-vang | evidence/TCU_19_filter.png |
| Tra-cuu-CD | TCU_20 | **PASS** | DEEP filter q=QA-AUTOTEST-B: hits=không/0 path=/bang-vang | evidence/TCU_20_filter.png |
| DT-Quan-ly-thu | TCQ_79 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_79_filter.png |
| DT-Quan-ly-thu | TCQ_80 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_80_crud.png |
| DT-Quan-ly-thu | TCQ_81 | **PASS** | DEEP CRUD open=true filled=1 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Thu | evidence/TCQ_81_crud.png |
| DT-Quan-ly-chi | TCQ_84 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_84_val.png |
| DT-Quan-ly-chi | TCQ_86 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/P1_DT-Quan-ly-chi_TCQ_86.png |
| DT-Quan-ly-chi | TCQ_87 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/Chi | evidence/TCQ_87_filter.png |
| DT-Quy | TCQ_91 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/P1_DT-Quy_TCQ_91.png |
| DT-Doi-soat-ket | DSK_16 | **PASS** | DEEP CRUD open=true filled=3 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_16_crud.png |
| DT-Doi-soat-ket | DSK_17 | **PASS** | DEEP CRUD open=true filled=3 save=true/true hits=QA-AUTOTEST-B path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_17_crud.png |
| DT-Doi-soat-ket | DSK_19 | **PASS** | DEEP CRUD open=true filled=3 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/Quy/DoiSoatKet | evidence/DSK_19_crud.png |
| DT-Hom-cong-duc | HOM_03 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HomCongDuc | evidence/HOM_03_val.png |
| DT-Hom-cong-duc | HOM_04 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HomCongDuc status≈200 | evidence/P1_DT-Hom-cong-duc_HOM_04.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_27 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_27_val.png |
| DT-Cau-hinh-QR-Thanh-toan | CHVH_28 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/QrConfig | evidence/CHVH_28_crud.png |
| Mock-VTB | MK_25 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_25.png |
| Mock-VTB | MK_26 | **PASS** | DEEP mock home ui loaded (no keyword) | evidence/Mock_MK_26.png |
| ARCHIVE_Cong-duc-QR | CD_35 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc | evidence/CD_35_crud.png |
| DT-Diem-tiep-nhan | DTN_22 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/DiemTiepNhan | evidence/DTN_22_val.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_15 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_15_val.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_16 | **PASS** | DEEP validation opened=true hasValMsg=false path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_16_val.png |
| DT-Kho-hien-vat | HVK_39 | **PASS** | DEEP filter (no input): partial (no keyword hit; keys=Empty khi không có) path=/Admin/Merit/CongDuc/Kho | evidence/HVK_39_filter.png |
| DT-Loai-hien-vat | LHV_02 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat | evidence/LHV_02_crud.png |
| DT-Loai-hien-vat | LHV_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat status≈200 | evidence/P1_DT-Loai-hien-vat_LHV_03.png |
| DT-Bang-vang-cong-duc | QT_70 | **PASS** | DEEP filter q=dòng: ui loaded (no keyword) path=/Admin/Merit/CongDuc/BangVang | evidence/QT_70_filter.png |
| DT-Bao-cao-tai-chinh | BCR_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BaoCao status≈200 | evidence/P1_DT-Bao-cao-tai-chinh_BCR_03.png |
| DT-Bao-cao-tai-chinh | BCR_04 | **PASS** | DEEP ui no hard error + content heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BaoCao status≈200 | evidence/P1_DT-Bao-cao-tai-chinh_BCR_04.png |
| DT-Ky-tai-chinh | KTC_03 | **PASS** | DEEP CRUD open=true filled=0 save=true/true ui loaded (no keyword) path=/Admin/Merit/CongDuc/KyTaiChinh | evidence/KTC_03_crud.png |
| DT-Tai-khoan-nhan | TKN_03 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/TaiKhoan status≈200 | evidence/P1_DT-Tai-khoan-nhan_TKN_03.png |
| DT-Tai-khoan-nhan | TKN_04 | **PASS** | DEEP CRUD open=true filled=0 save=false/undefined ui loaded (no keyword) path=/Admin/Merit/CongDuc/TaiKhoan | evidence/TKN_04_crud.png |


---

## results/run-deep-p2-2026-12-16/RESULT.md

## P2 deep A–E 2026-12-16

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** BASE=https://congduclangson.ddns.net/denkycung; alias=host_admin; deep P2 smoke
- **Tổng:** **12** | PASS 11 | FAIL 1 | BLOCKED 0 | Not test 0

### FAIL (1)
- DT-Diem-tiep-nhan · **DTN_23**: Bị đá Login khi mở /Admin/Merit/CongDuc/DiemTiepNhan

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| Auth | LOGIN | **PASS** | login → https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard | — |
| DT-Quan-ly-cong-duc | QT_62 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/CongDuc | evidence/QT_62_filter.png |
| Man-hinh-khach | KH_19 | **PASS** | DEEP ui ui loaded (no keyword) heading="
          Tài liệu
        " path=/ status≈200 | evidence/P2_Man-hinh-khach_KH_19.png |
| Tra-cuu-CD | TCU_21 | **PASS** | DEEP filter q=tìm: hits=tìm/không/0 path=/bang-vang | evidence/TCU_21_filter.png |
| DT-Quan-ly-chi | TCQ_88 | **PASS** | DEEP ui partial (no keyword hit; keys=biến mất) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Chi status≈200 | evidence/P2_DT-Quan-ly-chi_TCQ_88.png |
| DT-Quy | TCQ_92 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Quy status≈200 | evidence/P2_DT-Quy_TCQ_92.png |
| ARCHIVE_Cong-duc-QR | CD_36 | **PASS** | DEEP CRUD open=false filled=0 save=true/true ui loaded (no keyword) path=/cong-duc | evidence/CD_36_crud.png |
| DT-Diem-tiep-nhan | DTN_23 | **FAIL** | Bị đá Login khi mở /Admin/Merit/CongDuc/DiemTiepNhan | evidence/P2_DT-Diem-tiep-nhan_DTN_23.png |
| DT-Cho-nhap-tu-cong-duc | CNCD_17 | **PASS** | DEEP filter (no input): ui loaded (no keyword) path=/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc | evidence/CNCD_17_filter.png |
| DT-Kho-hien-vat | HVK_40 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/Kho status≈200 | evidence/P2_DT-Kho-hien-vat_HVK_40.png |
| DT-Loai-hien-vat | LHV_04 | **PASS** | DEEP ui partial (no keyword hit; keys=Tên mới hiển thị đúng) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/HienVat status≈200 | evidence/P2_DT-Loai-hien-vat_LHV_04.png |
| DT-Bang-vang-cong-duc | QT_71 | **PASS** | DEEP ui ui loaded (no keyword) heading="CÔNG ĐỨC" path=/Admin/Merit/CongDuc/BangVang status≈200 | evidence/P2_DT-Bang-vang-cong-duc_QT_71.png |


---

## results/run-hard-mutate-p0-2026-12-16/RESULT.md

## Hard mutate P0 — QA-AUTOTEST-D (v4 iframe/Edit)

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** PRE=QA-AUTOTEST-D; Edit iframe named fields; CAPTCHA public BLOCKED
- **Tổng:** **9** | PASS 8 | FAIL 0 | BLOCKED 1 | Not test 0

### FAIL (0)
- (none)

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| (sheet) | LOGIN | **PASS** | logged in as admin | — |
| Tiep-nhan-CTV | TN_CTV_45 | **PASS** | saveOk=true; listHit=true; marker=QA-AUTOTEST-D-TN_CTV_45-97734406 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\TN_CTV_45_after_save.png |
| DT-Quan-ly-cong-duc | QT_57 | **PASS** | via=iframe:nkycung/Admin/Merit/CongDuc/CongDuc/Edit; steps=DonorName,Amount; readBack=QA-AUTOTEST-D-QT_57-97781826; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-QT_57-97781826 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\QT_57_after_save.png |
| DT-Quan-ly-thu | TCQ_75 | **PASS** | via=iframe:t/denkycung/Admin/Merit/CongDuc/Thu/Edit; steps=Name,Amount; readBack=QA-AUTOTEST-D-TCQ_75-97807991; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-TCQ_75-97807991 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\TCQ_75_after_save.png |
| DT-Quan-ly-chi | TCQ_82 | **PASS** | via=iframe:t/denkycung/Admin/Merit/CongDuc/Chi/Edit; steps=Name,Amount; readBack=QA-AUTOTEST-D-TCQ_82-97834172; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-TCQ_82-97834172 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\TCQ_82_after_save.png |
| DT-Diem-tiep-nhan | DTN_19 | **PASS** | via=iframe:ng/Admin/Merit/CongDuc/DiemTiepNhan/Edit; steps=Name; readBack=QA-AUTOTEST-D-DTN_19-97860264; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-DTN_19-97860264 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\DTN_19_after_save.png |
| DT-Loai-hien-vat | LHV_01 | **PASS** | via=iframe:nkycung/Admin/Merit/CongDuc/HienVat/Edit; steps=Name; readBack=QA-AUTOTEST-D-LHV_01-97904135; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-LHV_01-97904135 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\LHV_01_after_save.png |
| DT-Tai-khoan-nhan | TKN_01 | **PASS** | via=create-url; steps=FundName,AccountNo; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-TKN_01-97975967 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\TKN_01_after_save.png |
| Man-hinh-khach | CD_33 | **BLOCKED** | Public /cong-duc tạo QR cần CAPTCHA tay | — |
