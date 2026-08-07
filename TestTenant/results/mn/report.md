# Báo cáo lỗi smoke test ETP Mầm non — Nhóm tenant Độ ưu tiên 1

- **Ngày chạy:** 2026-07-27
- **Nguồn danh sách tenant:** `Tenant.xlsx` (225 trường mầm non), lọc cột "Độ ưu tiên" = 1 → 4 tenant
- **Prompt/checklist áp dụng:** `TestTenant/qa/playwright-smoke/PROMPT-etp-mamnon-smoke.md` (14 bước smoke, đã cập nhật 27/07/2026)
- **Tài khoản test:** `quantri` (dùng chung cho toàn bộ tenant)
- **Quy tắc chạy:** step lỗi vẫn tiếp tục chạy hết các bước của site đó, không dừng case giữa chừng.
- **Kết quả đầy đủ từng site FAIL:** xem `TestTenant/qa/playwright-smoke/results/*.json`

## Tóm tắt

| STT | Tenant | Domain | Kết quả | Số step FAIL |
|---|---|---|---|---|
| 68 | Trường MN 1 An Sơn | mn1anson | PASS | 0/14 |
| 70 | MN Lương Năng | mnluongnang | **FAIL** | 3/14 |
| 72 | MN1 Tri Lễ | mn1trile | **FAIL** | 2/14 |
| 214 | Trường Mầm non Hoàng Văn Thụ | mnhoangvanthu (mnhoangvanthuvl.langson.edu.vn) | PASS | 0/14 |

**2/4 site PASS, 2/4 site FAIL.**

## Chi tiết site FAIL

### STT70 — MN Lương Năng (mnluongnang)

- **Step 01 (Trang chủ) — Hero trống:** `.etp-slideshow-hero-widget.is-empty` xuất hiện, không có `img`, có text "Chưa có ảnh hero — chọn Slide show trong cấu hình widget." → FAIL theo hard rule (ngoại lệ bắt buộc).
- **Step 07 (Login SSO) — vẫn còn lỗi sau đăng nhập:** Đăng nhập SSO thành công (user-trigger hiện, ẩn nút đăng nhập, về đúng trang chủ) nhưng hero vẫn trống giống step 01 → FAIL vì cùng gốc lỗi hero.
- **Step 14 (Etest exams) — lỗi kết nối:** `https://mnluongnang-etest.langson.edu.vn/admin/exams` báo `ERR_HTTP_RESPONSE_CODE_FAILURE` khi điều hướng; gọi `fetch()` cũng báo `TypeError: Failed to fetch`. Subdomain etest có vẻ không được cấp/không phản hồi đúng cho tenant này.
- Tất cả các step khác (02, 02b, 03–06, 08–13) đều PASS bình thường.
- Result file: `results/mnluongnang.langson.edu.vn-20260727-113900.json`

### STT72 — MN1 Tri Lễ (mn1trile)

- **Step 01 (Trang chủ) — Hero trống:** cùng lỗi hero trống như trên.
- **Step 07 (Login SSO):** đăng nhập thành công nhưng hero vẫn trống → FAIL cùng gốc.
- Tất cả step khác đều PASS, kể cả Etest exams (step 14) — hoạt động bình thường.
- Result file: `results/mn1trile.langson.edu.vn-20260727-114220.json`

## Site PASS hoàn toàn (2/4)

- **STT68 — mn1anson:** PASS toàn bộ 14/14 step. Trang chủ có nội dung tin tức thật (35 bài), form tạo tin đầy đủ field, dropdown "Hành động quy trình" mở được, crawl menu công khai + admin đều không lỗi.
- **STT214 — mnhoangvanthu:** PASS toàn bộ 14/14 step.

## Nhận xét chung

- Lỗi "hero trống" (2/4 site FAIL vì lý do này) là lỗi đã biết từ pilot batch trước (nhóm lỗi A), không phải phát hiện mới.
- Site `mnluongnang` có thêm 1 lỗi riêng: subdomain etest không kết nối được — khác các site còn lại nơi etest hoạt động bình thường.
- Sau khi bỏ check "banner có tự động chuyển slide hay không" (theo yêu cầu 27/07/2026), không còn site nào bị tính FAIL chỉ vì lý do đó nữa.

---
*Ghi chú: Không ghi password vào bất kỳ file result/report nào. Còn 221/225 tenant chưa test (đã test: STT68, 70, 72, 214).*
