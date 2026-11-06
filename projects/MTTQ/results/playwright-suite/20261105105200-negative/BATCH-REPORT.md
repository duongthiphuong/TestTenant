# Báo cáo kiểm thử — MTTQ negative / toast (bổ sung sau daily happy)

## Dấu vân tay môi trường
- URL đã bắn vào: `https://ubmattran-caobang.ddns.net/`
- Commit: `14f8fe4` (+ script `tests/negative/negative-main.spec.ts` local) · Tài khoản: `admin`, `QA-AT-mttq-tinh`, citizen `trang`
- Thời điểm: 2026-11-05 ~10:52 → ~10:53 (+07)
- Run ID: `20261105105200-negative`
- Tiến độ: 12/12 · PASS 11 · FAIL 0 · SKIPPED 1 · BLOCKED 0
- Cổng dụng cụ đo: ĐẠT (selftest đợt trước trong ngày) · Vệ sinh: SẠCH
- Lane: ui · Project Playwright: `negative` (không phụ thuộc auth setup 6 role)

## Giới hạn
- Chỉ negative High/Medium đã có trong `features/dang-nhap` + `hoso` + tra cứu mã giả — **chưa** chạy `bo-sung-negative.mjs` (catalog/CMS đầy đủ) hay toàn bộ toast GUI gửi KN.
- `A_DN_05` dùng `trang` + MK sai (account.md không có alias `TK_test_sai_mk`).

## PASS
| ID | Ghi chú |
|---|---|
| A_DN_02 | Toast «Tên đăng nhập hoặc mật khẩu không đúng!» |
| A_DN_09 | Cùng họ toast với MK admin + tên giả |
| A_DN_03 | Trống tên — không vào admin |
| A_DN_06 | Trống MK — không vào admin |
| A_DN_NEG_BOTH_EMPTY | Trống cả hai |
| A_DN_04 | Tên khoảng trắng |
| A_DN_05 | `trang` + Sai@12345 → cùng toast |
| A_DN_NEG_AFTER_FAIL | Sai rồi sửa đúng → vào admin |
| A_HS_03 | CreateManual trống — không nhảy Detail |
| A_HS_04 | Chỉ nội dung — bị chặn |
| A_GUI_NEG_LOOKUP | `TC-20990101-NOPE` — không 5xx |

Evidence: `evidence/*.png`

## SKIPPED
### A_HS_06 — Lọc list chuỗi không khớp
- Lý do: không thấy ô tìm/lọc trên `/admin/Petitions` (selector hiện tại) → skip TOOL, không chấm FAIL sản phẩm.

## FAIL
*(không)*

## Dọn dẹp
- Không tạo HS mới (cleanup-queue rỗng `[]`).

## Bài học / TC đề xuất
| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | Ô tìm list Petitions không khớp locator generic | Dò DOM thật rồi bổ sung A_HS_06 |
| L2 | Batch negative nên dùng `--project=negative` | Tránh 1 MK Ban lệch chặn cả suite |
