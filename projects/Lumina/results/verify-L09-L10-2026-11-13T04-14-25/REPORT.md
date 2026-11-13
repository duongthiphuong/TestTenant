# Verify L-09 / L-10 — 2026-11-13

**URL:** `https://lumina-qctechnology.ddns.me` (cùng hệ quay video 2026-11-12)  
**Tài khoản:** Admin  
**Protocol:** chứng nhân → case gốc ×3  
**Thư mục:** `results/verify-L09-L10-2026-11-13T04-14-25/`

## Kết luận

| Bug | Kết luận | Hành động |
|---|---|---|
| **L-09** #8666 Tạo ảnh | **VERIFIED** — PASS 3/3 | **Đóng** — xoá khỏi `BUG-LIST.md`, ADO → **Done** |
| **L-10** #8667 Tạo slide | **FLAKY** — 1 PASS / 2 FAIL (message gốc) | **Giữ mở** — cập nhật sổ + comment ADO |

## Chứng nhân

| Run | Verdict | Ghi chú |
|---|---|---|
| W1 Tạo biểu đồ | **PASS** | Môi trường AI Studio ổn định đủ để so sánh |

## L-09 — case gốc ×3

| Run | @5s | Final | Verdict |
|---|---|---|---|
| L09-1 | Đang tạo (không fail nhanh) | Có poster | **PASS** |
| L09-2 | tương tự | Có ảnh | **PASS** |
| L09-3 | tương tự | Có ảnh | **PASS** |

Triệu chứng gốc («Tạo ảnh không thành công» trong ~3–5s) **không tái hiện**.

## L-10 — case gốc ×3 (+ poll phiên timeout)

| Run | Trong cửa sổ 180s | Poll sau | Verdict cuối |
|---|---|---|---|
| L10-1 | Còn đóng gói PPTX | **FAIL** «Không tạo được bài thuyết trình» | **FAIL** |
| L10-2 | Có **Tải PPTX** | — | **PASS** |
| L10-3 | Còn đóng gói | **FAIL** cùng message | **FAIL** |

→ Đổi kết quả giữa các lần → **FLAKY**, không phải đã fix.

## Regression

QA yêu cầu đóng nếu không còn bug → với L-09: **bỏ qua regression formal**, đóng ngay sau VERIFIED.  
L-10: không vào regression / không đóng.

## ADO

- #8666 → Done (comment verify)  
- #8667 → To Do (comment FLAKY + evidence)
