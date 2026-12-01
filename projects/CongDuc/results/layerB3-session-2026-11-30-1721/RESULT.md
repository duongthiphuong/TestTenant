# B3 — Session / nộp tiền (nhẹ) · 2026-11-30

**G3:** Phuong đồng ý chạy (tạo donation thật).

| | |
|---|---|
| Host | `https://devicecongduclangson.ddns.net` |
| API | `POST /v1/sessions` (ký RSA-SHA256, `X-Key-Id`) |
| Device | `KBA-00013-XYZ` |
| Evidence | `summary.json` · `console.txt` · `b3-sessions.js` · `run-meta.json` |

## Kết quả từng case

| Case | Việc | Kết quả |
|---|---|---|
| SES-01 | Tạo donation mới (seq 16) | **201** stored |
| SES-02 | Gửi lại đúng bản + chữ ký | **200** duplicate |
| SES-03 | Cùng seq, nội dung khác | **409** (đúng kỳ vọng) |
| SES-04a/b | Thêm 2 donation (seq 17, 18) | **201** / **201** |
| SES-05 | 3 luồng song song (seq 19–21) | **201** ×3 · **không 503** |

## Có 503 không?

**Không** — session/nộp tiền trong phạm vi nhẹ này không gặp 503.

## Donation tạo ra (nhờ Dev dọn)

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

## Kết luận ngắn

- Ký mTLS + RSA từ PEM **hoạt động**.
- Hợp đồng 201 / 200 duplicate / 409 **khớp spec**.
- 3 request song song vẫn 201, chưa thấy quá tải session.
