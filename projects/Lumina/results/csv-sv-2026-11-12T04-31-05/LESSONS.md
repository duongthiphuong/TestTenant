# LESSONS — fan-out CGS / CVX / CSV (2026-11-12)

## Automation
- Tool có tab «Chọn tệp» / «Dán văn bản»: phải click «Dán văn bản» trước khi `textarea.fill` — nếu không CTA chạy trống và timeout 180s (`CVX_*`, lần 1).
- `tools.find(toolRe)` lấy match đầu: «sử dụng vốn» khớp «Lập kế hoạch sử dụng vốn xây dựng» trước «Lên kế hoạch sử dụng vốn» → siết `toolRe` thành `Lên kế hoạch sử dụng vốn$`.

## Product / potential bug
- `CGS_08` (CTA khi thiếu hồ sơ + ghi chú trống): hệ thống vẫn chạy và sinh khung «BÁO CÁO GIÁM SÁT THI CÔNG» (AI ghi rõ user không cung cấp nội dung). Tái lập 2 lượt. Kỳ vọng case neg = chặn/báo thiếu. Chưa cổng bug (`H-02`).

## TC đề xuất
- Neg riêng: CTA khi chỉ có tab tệp trống (không chuyển paste) vs CTA khi paste rỗng.
