# Báo cáo kiểm thử — MTTQ edge / Error Guessing

## Dấu vân tay môi trường
- URL đã bắn vào: `https://ubmattran-caobang.ddns.net/`
- Commit gốc: `14f8fe4` · Suite: `tests/edge/edge-main.spec.ts` · Tài khoản: `admin`, `QA-AT-mttq-tinh`
- Thời điểm: 2026-11-05 ~10:58 → ~11:00 (+07)
- Run ID: `20261105105827-edge`
- Tiến độ: 10/10 · PASS 10 · FAIL 0 · SKIPPED 0 · BLOCKED 0
- Lane: ui · Project: `edge` · Không BVA bịa ngưỡng (K-01)

## Giới hạn
- Edge = Error Guessing / D-20 / probe XSS·dài·ký tự đặc biệt — **không** phải BVA đủ biên (thiếu số trong spec).
- Không phủ upload file biên / dung lượng (chưa có số trong nguồn → không bịa).

## PASS
| ID | Nội dung |
|---|---|
| A_DN_EDGE_CASE | Tên admin hoa/thường → đăng nhập được (D-20) |
| A_DN_EDGE_TRIM | Khoảng trắng đầu/cuối tên — hệ thống xử lý ổn (vào được hoặc chặn; không 5xx) |
| A_DN_EDGE_INJECT | `' OR '1'='1` → toast sai TK/MK, không SqlException |
| A_HS_05 | Hủy tạo CreateManual — không Detail mới |
| A_HS_EDGE_WHITESPACE | Nội dung chỉ space — bị chặn |
| A_HS_EDGE_XSS | `<script>alert(1)</script>` họ tên — không dialog |
| A_HS_EDGE_LONG | Nội dung ~8k — không crash/5xx |
| A_CT_04 | GUID `00000000-…` — không crash trắng |
| A_TR_EDGE_SPECIAL | Mã TC ký tự đặc biệt — không 5xx |
| A_TR_EDGE_EMPTY | Tra cứu khoảng trắng — ổn định |

Evidence: `evidence/*.png` (copy từ `edge-latest/`).

## FAIL / BLOCKED
*(không)*

## Dọn dẹp
- `cleanup-queue.json` = `[]` — không HS QA-AUTOTEST sót từ batch này.

## Bài học
| # | Quan sát | Ghi chú |
|---|---|---|
| L1 | Chạy: `npm run test:edge` | Tách project giống negative |
| L2 | Muốn BVA độ dài thật | Cần PO chốt max ký tự Content / SenderFullName |
